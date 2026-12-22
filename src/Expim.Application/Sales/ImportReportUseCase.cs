using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Sales;

namespace Expim.Application.Sales;

public sealed record ImportResult(int Added, int Updated, int Unchanged, int Rejected, IReadOnlyList<RowError> Errors);

public sealed class ImportReportUseCase(
    IReportReader reports, IProductCatalog catalog, IOperationLedger ledger, TimeProvider clock)
{
    private const int MaxReportedErrors = 100;

    public async Task<Result<ImportResult>> ExecuteAsync(
        Marketplace marketplace, string fileName, Stream content, CancellationToken cancellationToken)
    {
        var parsed = await reports.ReadAsync(marketplace, content, cancellationToken);
        if (parsed.Failed)
            return parsed.Failure;

        var errors = parsed.Value.Errors.ToList();
        var incoming = await MatchToProductsAsync(marketplace, parsed.Value.Rows, errors, cancellationToken);

        var externalIds = incoming.Keys.Select(key => key.ExternalId).Distinct().ToList();
        var existing = await ledger.FindAsync(marketplace, externalIds, cancellationToken);

        var added = new List<MarketplaceOperation>();
        var updated = 0;
        foreach (var (key, operation) in incoming)
        {
            if (!existing.TryGetValue(key, out var saved))
                added.Add(operation);
            else if (saved.CorrectFrom(operation))
                updated++;
        }

        var result = new ImportResult(
            added.Count, updated, incoming.Count - added.Count - updated, errors.Count, [.. errors.OrderBy(error => error.Line).Take(MaxReportedErrors)]);
        var import = new ImportRecord
        {
            ImportedAtUtc = clock.GetUtcNow().UtcDateTime,
            Marketplace = marketplace,
            FileName = fileName,
            Added = result.Added,
            Updated = result.Updated,
            Unchanged = result.Unchanged,
            Rejected = result.Rejected,
        };

        return await ledger.TryRecordAsync(added, import, cancellationToken)
            ? result
            : new Failure("Эти операции только что загрузил кто-то ещё. Загрузите файл снова", FailureKind.Conflict);
    }

    private async Task<Dictionary<OperationKey, MarketplaceOperation>> MatchToProductsAsync(
        Marketplace marketplace, IReadOnlyList<ReportRow> rows, List<RowError> errors, CancellationToken cancellationToken)
    {
        var productIds = await catalog.ReadProductIdsBySkuAsync(marketplace, cancellationToken);

        var today = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime);

        var operations = new Dictionary<OperationKey, MarketplaceOperation>();
        foreach (var row in rows)
        {
            if (!productIds.TryGetValue(row.ExternalSku, out var productId))
            {
                errors.Add(new RowError(row.Line, $"артикул «{row.ExternalSku}» не привязан к товару"));
                continue;
            }

            if (!MarketplaceOperation.IsPlausibleDate(row.Date, today))
            {
                errors.Add(new RowError(row.Line, $"дата {row.Date:dd.MM.yyyy} — в будущем или слишком давно"));
                continue;
            }

            var operation = ToOperation(marketplace, productId, row);
            if (operation.Failed)
                errors.Add(new RowError(row.Line, operation.Failure.Message));
            else if (!operations.TryAdd(operation.Value.Key, operation.Value))
                errors.Add(new RowError(row.Line, $"операция «{row.ExternalId}» уже есть в этом файле"));
        }

        return operations;
    }

    private static Result<MarketplaceOperation> ToOperation(Marketplace marketplace, ProductId productId, ReportRow row)
    {
        var key = OperationKey.Create(marketplace, row.ExternalId, productId, row.Kind);
        return key.Failed
            ? key.Failure
            : MarketplaceOperation.Create(key.Value, row.Date, row.Quantity, row.Amount, row.Commission, row.Logistics);
    }
}
