using Expim.Application.Sales;
using Expim.Domain;
using Expim.Domain.Sales;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal sealed class OperationLedger(ExpimDbContext db) : IOperationLedger
{
    // SQLite allows 32 766 parameters in one statement
    private const int MaxSqlParameters = 10_000;

    public async Task<IReadOnlyDictionary<OperationKey, MarketplaceOperation>> FindAsync(
        Marketplace marketplace, IReadOnlyCollection<string> externalIds, CancellationToken cancellationToken)
    {
        var found = new Dictionary<OperationKey, MarketplaceOperation>();
        foreach (var chunk in externalIds.Chunk(MaxSqlParameters))
        {
            var operations = db.Operations
                .Where(operation => operation.Marketplace == marketplace && chunk.Contains(operation.ExternalId));
            await foreach (var operation in operations.AsAsyncEnumerable().WithCancellation(cancellationToken))
                found.Add(operation.Key, operation);
        }

        return found;
    }

    public async Task<bool> TryRecordAsync(
        IReadOnlyCollection<MarketplaceOperation> added, ImportRecord import, CancellationToken cancellationToken)
    {
        db.Operations.AddRange(added);
        db.Imports.Add(import);
        return await db.TrySaveWithCostsAsync(cancellationToken);
    }

    public async Task AddAsync(IReadOnlyCollection<MarketplaceOperation> operations, CancellationToken cancellationToken)
    {
        db.Operations.AddRange(operations);
        if (!await db.TrySaveWithCostsAsync(cancellationToken))
            throw new InvalidOperationException("The number of a manual sale is random and must not repeat");
    }

    public Task<int> ReadCostedUnitsAsync(long operationId, CancellationToken cancellationToken) =>
        db.CostAllocations.Where(allocation => allocation.OperationId == operationId)
            .SumAsync(allocation => allocation.Quantity, cancellationToken);

    public async Task<IReadOnlyList<ImportRecord>> ReadRecentImportsAsync(int count, CancellationToken cancellationToken) =>
        await db.Imports.AsNoTracking().OrderByDescending(item => item.Id).Take(count).ToListAsync(cancellationToken);
}
