using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Analytics;
using Expim.Domain.Sales;

namespace Expim.Application.Analytics;

// The operations and batches behind every figure of the report
public sealed record Journal(
    DateOnly From, DateOnly To, IReadOnlyList<OperationDto> Operations, IReadOnlyList<ReceiptDto> Receipts);

// Cost is null when some units have no batch; IsCounted is false when the product is left out of the profit
public sealed record OperationDto(
    long Id, string Number, DateOnly Date, Marketplace Marketplace, int ProductId, string ProductName, OperationKind Kind,
    int Quantity, long Amount, long Commission, long Logistics, long? Cost, bool IsCounted, bool IsManual, IReadOnlyList<UsedBatch> Batches);

public sealed record ReceiptDto(
    int Id, DateOnly Date, int ProductId, string ProductName, int Quantity, long UnitCost, int Remaining);

public sealed class GetJournalUseCase(IOperationJournal journal, IStockFigures stock, IProductCatalog catalog)
{
    public async Task<Result<Journal>> ExecuteAsync(
        DateOnly from, DateOnly to, Marketplace? marketplace, CancellationToken cancellationToken)
    {
        var period = Period.Create(from, to);
        if (period.Failed)
            return period.Failure;

        var products = await catalog.ReadAllAsync(cancellationToken);
        var entries = await journal.ReadAsync(period.Value, cancellationToken);
        var costs = entries.ToDictionary(entry => entry.Id, CostOf);
        var uncounted = entries.Where(entry => costs[entry.Id] is null).Select(entry => entry.ProductId).ToHashSet();
        var balances = await stock.ReadBalancesAsync(to, cancellationToken);

        return new Journal(
            from, to,
            [.. entries.Where(entry => marketplace is null || entry.Marketplace == marketplace).Select(entry => new OperationDto(
                entry.Id, entry.Number, entry.Date, entry.Marketplace, entry.ProductId.Value, products[entry.ProductId].Name,
                entry.Kind, entry.Quantity, entry.Amount, entry.Commission, entry.Logistics, costs[entry.Id],
                !uncounted.Contains(entry.ProductId), OperationKey.IsManualNumber(entry.Number), entry.Batches))],
            [.. balances.OrderByDescending(batch => batch.Date).ThenByDescending(batch => batch.ReceiptId.Value)
                .Select(batch => new ReceiptDto(
                    batch.ReceiptId.Value, batch.Date, batch.ProductId.Value, products[batch.ProductId].Name,
                    batch.Quantity, batch.UnitCost, batch.Remaining))]);
    }

    private static long? CostOf(JournalEntry entry)
    {
        var movesGoods = entry.Kind is OperationKind.Sale or OperationKind.Return;
        var units = Math.Abs(entry.Batches.Sum(batch => batch.Quantity));
        return movesGoods && units != entry.Quantity ? null : entry.Batches.Sum(batch => batch.Quantity * batch.UnitCost);
    }
}
