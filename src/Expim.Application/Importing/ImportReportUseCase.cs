using Expim.Application.Importing.Formats;
using Expim.Application.Storage;
using Expim.Domain;
using Expim.Domain.Operations;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Expim.Application.Importing;

public sealed record ImportResult(int Added, int Updated, int Unchanged, IReadOnlyList<RowError> Errors);

public sealed class ImportReportUseCase(ExpimDbContext db, TimeProvider clock)
{
    private const int SqliteConstraint = 19;

    public async Task<Result<ImportResult>> ExecuteAsync(
        Marketplace marketplace, string fileName, Stream content, CancellationToken cancellationToken)
    {
        var parsed = await ReportReader.ReadAsync(content, ReportFormat.For(marketplace), cancellationToken);
        if (parsed.Failed)
            return parsed.Failure;

        var errors = parsed.Value.Errors.ToList();
        var incoming = await MatchToProductsAsync(marketplace, parsed.Value.Rows, errors, cancellationToken);

        var externalIds = incoming.Keys.Select(key => key.ExternalId).Distinct().ToList();
        var existing = await db.Operations
            .Where(operation => operation.Marketplace == marketplace && externalIds.Contains(operation.ExternalId))
            .ToDictionaryAsync(operation => operation.Key, cancellationToken);

        var (added, updated) = (0, 0);
        foreach (var (key, operation) in incoming)
        {
            if (!existing.TryGetValue(key, out var saved))
            {
                db.Operations.Add(operation);
                added++;
            }
            else if (saved.CorrectFrom(operation))
            {
                updated++;
            }
        }

        var result = new ImportResult(
            added, updated, incoming.Count - added - updated, [.. errors.OrderBy(error => error.Line)]);
        db.Imports.Add(new ImportRecord
        {
            ImportedAtUtc = clock.GetUtcNow().UtcDateTime,
            Marketplace = marketplace,
            FileName = fileName,
            Added = result.Added,
            Updated = result.Updated,
            Unchanged = result.Unchanged,
            Rejected = result.Errors.Count,
        });
        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (exception.InnerException is SqliteException { SqliteErrorCode: SqliteConstraint })
        {
            return new Failure("Эти операции только что загрузил кто-то ещё. Загрузите файл снова", FailureKind.Conflict);
        }

        return result;
    }

    private async Task<Dictionary<OperationKey, MarketplaceOperation>> MatchToProductsAsync(
        Marketplace marketplace, IReadOnlyList<ReportRow> rows, List<RowError> errors, CancellationToken cancellationToken)
    {
        var productIds = await db.Listings
            .Where(listing => listing.Marketplace == marketplace)
            .ToDictionaryAsync(listing => listing.ExternalSku, listing => listing.ProductId, cancellationToken);

        var operations = new Dictionary<OperationKey, MarketplaceOperation>();
        foreach (var row in rows)
        {
            if (!productIds.TryGetValue(row.ExternalSku, out var productId))
            {
                errors.Add(new RowError(row.Line, $"артикул «{row.ExternalSku}» не привязан к товару"));
                continue;
            }

            var key = new OperationKey(row.ExternalId, productId, row.Kind);
            var operation = MarketplaceOperation.Create(
                marketplace, key, row.Date, row.Quantity, row.Amount, row.Commission, row.Logistics);

            if (operation.Failed)
                errors.Add(new RowError(row.Line, operation.Failure.Message));
            else if (!operations.TryAdd(key, operation.Value))
                errors.Add(new RowError(row.Line, $"операция «{row.ExternalId}» уже есть в этом файле"));
        }

        return operations;
    }
}
