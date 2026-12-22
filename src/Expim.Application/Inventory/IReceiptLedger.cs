using Expim.Domain.Inventory;

namespace Expim.Application.Inventory;

// Every change recalculates the cost of the product's sales in the same transaction
public interface IReceiptLedger
{
    // False means the same request has already been stored
    Task<bool> TryAddAsync(Receipt receipt, CancellationToken cancellationToken);

    Task<bool> DeleteAsync(ReceiptId receiptId, CancellationToken cancellationToken);
}
