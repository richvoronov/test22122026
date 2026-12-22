using Expim.Domain.Inventory;

namespace Expim.Application.Inventory;

public interface IReceiptLedger
{
    // Every stored receipt recalculates the cost of the product's sales in the same transaction
    Task AddAsync(IReadOnlyCollection<Receipt> receipts, CancellationToken cancellationToken);
}
