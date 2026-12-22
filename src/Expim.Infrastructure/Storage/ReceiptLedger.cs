using Expim.Application.Inventory;
using Expim.Domain.Inventory;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal sealed class ReceiptLedger(ExpimDbContext db) : IReceiptLedger
{
    public Task<bool> TryAddAsync(Receipt receipt, CancellationToken cancellationToken)
    {
        db.Receipts.Add(receipt);
        return db.TrySaveWithCostsAsync(cancellationToken);
    }

    public async Task<bool> DeleteAsync(ReceiptId receiptId, CancellationToken cancellationToken)
    {
        var receipt = await db.Receipts.SingleOrDefaultAsync(item => item.Id == receiptId, cancellationToken);
        if (receipt is null)
            return false;

        db.Receipts.Remove(receipt);
        return await db.TrySaveWithCostsAsync(cancellationToken);
    }
}
