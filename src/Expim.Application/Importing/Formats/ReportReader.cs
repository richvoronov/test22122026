using System.Globalization;
using System.Text;
using CsvHelper;
using CsvHelper.Configuration;
using Expim.Domain;
using Expim.Domain.Operations;

namespace Expim.Application.Importing.Formats;

public sealed record ReportRow(
    int Line, string ExternalId, string ExternalSku, OperationKind Kind, DateOnly Date,
    int Quantity, long Amount, long Commission, long Logistics);

public sealed record RowError(int Line, string Message);

public sealed record ParsedReport(IReadOnlyList<ReportRow> Rows, IReadOnlyList<RowError> Errors);

public static class ReportReader
{
    private static readonly UTF8Encoding StrictUtf8 = new(encoderShouldEmitUTF8Identifier: false, throwOnInvalidBytes: true);

    public static async Task<Result<ParsedReport>> ReadAsync(
        Stream content, ReportFormat format, CancellationToken cancellationToken)
    {
        try
        {
            using var text = new StreamReader(content, StrictUtf8);
            return await ReadAsync(text, format, cancellationToken);
        }
        catch (DecoderFallbackException)
        {
            return new Failure("Файл не в кодировке UTF-8. Сохраните его как CSV UTF-8 и загрузите снова");
        }
    }

    // Lines are parsed one by one: reports have no multi-line fields, and an unclosed quote
    // must not swallow the rows after it
    private static async Task<Result<ParsedReport>> ReadAsync(
        TextReader text, ReportFormat format, CancellationToken cancellationToken)
    {
        var configuration = new CsvConfiguration(CultureInfo.InvariantCulture)
        {
            Delimiter = format.Delimiter,
            TrimOptions = TrimOptions.Trim,
            BadDataFound = null,
        };

        var headerLine = await text.ReadLineAsync(cancellationToken);
        if (string.IsNullOrWhiteSpace(headerLine))
            return new Failure("Файл пустой");

        var header = Split(headerLine, configuration);
        var missing = format.Columns.All.Except(header).ToList();
        if (missing.Count > 0)
            return new Failure($"Это не похоже на отчёт {format.Marketplace}: нет колонок {string.Join(", ", missing)}");

        var rows = new List<ReportRow>();
        var errors = new List<RowError>();
        for (var line = 2; await text.ReadLineAsync(cancellationToken) is { } rowLine; line++)
        {
            if (string.IsNullOrWhiteSpace(rowLine))
                continue;

            var fields = Split(rowLine, configuration);
            var row = fields.Length == header.Length
                ? ReadRow(line, column => fields[Array.IndexOf(header, column)], format)
                : new Failure($"колонок {fields.Length}, а в заголовке {header.Length}");

            if (row.Failed)
                errors.Add(new RowError(line, row.Failure.Message));
            else
                rows.Add(row.Value);
        }

        return new ParsedReport(rows, errors);
    }

    private static string[] Split(string line, CsvConfiguration configuration)
    {
        using var parser = new CsvParser(new StringReader(line), configuration);
        return parser.Read() ? parser.Record ?? [] : [];
    }

    private static Result<ReportRow> ReadRow(int line, Func<string, string> field, ReportFormat format)
    {
        var columns = format.Columns;

        var kindName = field(columns.Kind);
        if (!format.Kinds.TryGetValue(kindName, out var kind))
            return new Failure($"неизвестный вид операции «{kindName}»");

        if (!DateOnly.TryParseExact(field(columns.Date), format.DateFormat, CultureInfo.InvariantCulture, DateTimeStyles.None, out var date))
            return new Failure($"дата «{field(columns.Date)}» не в формате {format.DateFormat}");

        if (!int.TryParse(field(columns.Quantity), NumberStyles.None, CultureInfo.InvariantCulture, out var quantity))
            return new Failure($"количество «{field(columns.Quantity)}» — не целое число");

        var amount = MoneyField(columns.Amount);
        if (amount.Failed) return amount.Failure;
        var commission = MoneyField(columns.Commission);
        if (commission.Failed) return commission.Failure;
        var logistics = MoneyField(columns.Logistics);
        if (logistics.Failed) return logistics.Failure;

        return new ReportRow(
            line, field(columns.ExternalId), field(columns.ExternalSku), kind, date, quantity,
            amount.Value, commission.Value, logistics.Value);

        Result<long> MoneyField(string column)
        {
            const NumberStyles Style = NumberStyles.AllowDecimalPoint | NumberStyles.AllowLeadingSign;
            if (!decimal.TryParse(field(column), Style, format.Culture, out var rubles))
                return new Failure($"{column}: «{field(column)}» — не сумма");

            var kopecks = Money.FromRubles(rubles);
            return kopecks.Failed ? new Failure($"{column}: {kopecks.Failure.Message}") : kopecks;
        }
    }
}
