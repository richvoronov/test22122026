using Expim.Domain;
using Expim.Domain.Inventory;

namespace Expim.Application.Analytics;

public interface IStockFigures
{
    // Batches received by the date with the units that were still in stock at the end of it
    Task<IReadOnlyList<BatchBalance>> ReadBalancesAsync(DateOnly endOfDay, CancellationToken cancellationToken);
}

public sealed record BatchBalance(ReceiptId ReceiptId, ProductId ProductId, DateOnly Date, int Quantity, long UnitCost, int Remaining);
