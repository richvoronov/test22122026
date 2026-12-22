using System.Globalization;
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
    public static async Task<Result<ParsedReport>> ReadAsync(
        Stream content, ReportFormat format, CancellationToken cancellationToken)
    {
        using var text = new StreamReader(content);
        using var csv = new CsvReader(text, new CsvConfiguration(CultureInfo.InvariantCulture)
        {
            Delimiter = format.Delimiter,
            TrimOptions = TrimOptions.Trim,
            BadDataFound = null,
            MissingFieldFound = null,
        });

        if (!await csv.ReadAsync() || !csv.ReadHeader())
            return new Failure("Файл пустой");

        var missing = format.Columns.All.Except(csv.HeaderRecord ?? []).ToList();
        if (missing.Count > 0)
            return new Failure($"Это не похоже на отчёт {format.Marketplace}: нет колонок {string.Join(", ", missing)}. Нужен CSV в кодировке UTF-8");

        var rows = new List<ReportRow>();
        var errors = new List<RowError>();
        while (await csv.ReadAsync())
        {
            cancellationToken.ThrowIfCancellationRequested();
            var row = ReadRow(csv, format);
            if (row.Failed)
                errors.Add(new RowError(csv.Parser.RawRow, row.Failure.Message));
            else
                rows.Add(row.Value);
        }

        return new ParsedReport(rows, errors);
    }

    private static Result<ReportRow> ReadRow(CsvReader csv, ReportFormat format)
    {
        var columns = format.Columns;

        var kindName = Field(columns.Kind);
        if (!format.Kinds.TryGetValue(kindName, out var kind))
            return new Failure($"неизвестный вид операции «{kindName}»");

        if (!DateOnly.TryParseExact(Field(columns.Date), format.DateFormat, CultureInfo.InvariantCulture, DateTimeStyles.None, out var date))
            return new Failure($"дата «{Field(columns.Date)}» не в формате {format.DateFormat}");

        if (!int.TryParse(Field(columns.Quantity), NumberStyles.None, CultureInfo.InvariantCulture, out var quantity))
            return new Failure($"количество «{Field(columns.Quantity)}» — не целое число");

        var amount = MoneyField(columns.Amount);
        if (amount.Failed) return amount.Failure;
        var commission = MoneyField(columns.Commission);
        if (commission.Failed) return commission.Failure;
        var logistics = MoneyField(columns.Logistics);
        if (logistics.Failed) return logistics.Failure;

        return new ReportRow(
            csv.Parser.RawRow, Field(columns.ExternalId), Field(columns.ExternalSku), kind, date, quantity,
            amount.Value, commission.Value, logistics.Value);

        string Field(string column) => csv.GetField(column) ?? "";

        Result<long> MoneyField(string column)
        {
            const NumberStyles Style = NumberStyles.AllowDecimalPoint | NumberStyles.AllowLeadingSign;
            if (!decimal.TryParse(Field(column), Style, format.Culture, out var rubles))
                return new Failure($"{column}: «{Field(column)}» — не сумма");

            var kopecks = Money.FromRubles(rubles);
            return kopecks.Failed ? new Failure($"{column}: {kopecks.Failure.Message}") : kopecks;
        }
    }
}
