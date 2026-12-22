using Expim.Domain;
using Expim.Domain.Inventory;
using Expim.Domain.Sales;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal static class CostedSaving
{
    private const int SqliteConstraint = 19;

    // Sales, receipts and the cost built from them change together or not at all.
    // False means that a concurrent request has already stored the same row
    public static async Task<bool> TrySaveWithCostsAsync(this ExpimDbContext db, CancellationToken cancellationToken)
    {
        var changed = db.ChangeTracker.Entries<MarketplaceOperation>().Where(IsChanged).Select(entry => entry.Entity.ProductId)
            .Concat(db.ChangeTracker.Entries<Receipt>().Where(IsChanged).Select(entry => entry.Entity.ProductId))
            .ToHashSet();

        // The seeder saves several files inside its own transaction
        await using var own = db.Database.CurrentTransaction is null
            ? await db.Database.BeginTransactionAsync(cancellationToken)
            : null;
        try
        {
            // Costs go first: a batch cannot be deleted while a sale still refers to it
            foreach (var productId in changed)
                await ClearCostsAsync(db, productId, cancellationToken);
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (exception.InnerException is SqliteException { SqliteErrorCode: SqliteConstraint })
        {
            return false;
        }

        foreach (var productId in changed)
            await AllocateAsync(db, productId, cancellationToken);
        await db.SaveChangesAsync(cancellationToken);

        // The next recalculation deletes these rows past the change tracker
        foreach (var allocation in db.ChangeTracker.Entries<CostAllocation>().ToList())
            allocation.State = EntityState.Detached;

        if (own is not null)
            await own.CommitAsync(cancellationToken);
        return true;
    }

    private static async Task AllocateAsync(ExpimDbContext db, ProductId productId, CancellationToken cancellationToken)
    {
        var batches = await db.Receipts.AsNoTracking()
            .Where(receipt => receipt.ProductId == productId)
            .Select(receipt => new StockBatch(receipt.Id, receipt.Date, receipt.Quantity))
            .ToListAsync(cancellationToken);
        var movements = await db.Operations.AsNoTracking()
            .Where(operation => operation.ProductId == productId
                && (operation.Kind == OperationKind.Sale || operation.Kind == OperationKind.Return))
            .Select(operation => new { operation.Id, operation.Kind, operation.Date, operation.Quantity, operation.Marketplace, operation.ExternalId })
            .ToListAsync(cancellationToken);

        db.CostAllocations.AddRange(FifoCosting.Allocate(batches, movements.Select(item => new StockMovement(
            item.Id, item.Kind == OperationKind.Sale ? StockMovementKind.Sale : StockMovementKind.Return,
            item.Date, item.Quantity, $"{item.Marketplace}:{item.ExternalId}"))));
    }

    private static Task<int> ClearCostsAsync(ExpimDbContext db, ProductId productId, CancellationToken cancellationToken) =>
        db.CostAllocations
            .Where(allocation => db.Operations.Any(operation => operation.Id == allocation.OperationId && operation.ProductId == productId))
            .ExecuteDeleteAsync(cancellationToken);

    private static bool IsChanged<T>(Microsoft.EntityFrameworkCore.ChangeTracking.EntityEntry<T> entry) where T : class =>
        entry.State is EntityState.Added or EntityState.Modified or EntityState.Deleted
        || entry.ComplexProperties.Any(property => property.IsModified);
}
