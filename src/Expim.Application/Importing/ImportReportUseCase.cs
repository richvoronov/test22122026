using Expim.Application.Importing.Formats;
using Expim.Application.Storage;
using Expim.Domain;
using Expim.Domain.Operations;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Expim.Application.Importing;

public sealed record ImportResult(int Added, int Updated, int Unchanged, int Rejected, IReadOnlyList<RowError> Errors);

public sealed class ImportReportUseCase(ExpimDbContext db, TimeProvider clock)
{
    private const int SqliteConstraint = 19;
    private const int MaxReportedErrors = 100;

    // SQLite allows 32 766 parameters in one statement
    private const int MaxSqlParameters = 10_000;

    private static readonly DateOnly EarliestDate = new(2015, 1, 1);

    public async Task<Result<ImportResult>> ExecuteAsync(
        Marketplace marketplace, string fileName, Stream content, CancellationToken cancellationToken)
    {
        var parsed = await ReportReader.ReadAsync(content, ReportFormat.For(marketplace), cancellationToken);
        if (parsed.Failed)
            return parsed.Failure;

        var errors = parsed.Value.Errors.ToList();
        var incoming = await MatchToProductsAsync(marketplace, parsed.Value.Rows, errors, cancellationToken);

        var externalIds = incoming.Keys.Select(key => key.ExternalId).Distinct().ToList();
        var existing = new Dictionary<OperationKey, MarketplaceOperation>();
        foreach (var chunk in externalIds.Chunk(MaxSqlParameters))
        {
            var saved = db.Operations
                .Where(operation => operation.Marketplace == marketplace && chunk.Contains(operation.ExternalId));
            await foreach (var operation in saved.AsAsyncEnumerable().WithCancellation(cancellationToken))
                existing.Add(operation.Key, operation);
        }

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
            added, updated, incoming.Count - added - updated, errors.Count, [.. errors.OrderBy(error => error.Line).Take(MaxReportedErrors)]);
        db.Imports.Add(new ImportRecord
        {
            ImportedAtUtc = clock.GetUtcNow().UtcDateTime,
            Marketplace = marketplace,
            FileName = fileName,
            Added = result.Added,
            Updated = result.Updated,
            Unchanged = result.Unchanged,
            Rejected = result.Rejected,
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

        // One mistyped year would move the default period away from the real data
        var latestDate = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime).AddDays(1);

        var operations = new Dictionary<OperationKey, MarketplaceOperation>();
        foreach (var row in rows)
        {
            if (!productIds.TryGetValue(row.ExternalSku, out var productId))
            {
                errors.Add(new RowError(row.Line, $"артикул «{row.ExternalSku}» не привязан к товару"));
                continue;
            }

            if (row.Date < EarliestDate || row.Date > latestDate)
            {
                errors.Add(new RowError(row.Line, $"дата {row.Date:dd.MM.yyyy} — в будущем или слишком давно"));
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
