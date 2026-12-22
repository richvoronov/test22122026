using Expim.Application.Inventory;
using Expim.Domain.Inventory;

namespace Expim.Infrastructure.Storage;

internal sealed class ReceiptLedger(ExpimDbContext db) : IReceiptLedger
{
    public async Task AddAsync(IReadOnlyCollection<Receipt> receipts, CancellationToken cancellationToken)
    {
        db.Receipts.AddRange(receipts);
        if (!await db.TrySaveWithCostsAsync(cancellationToken))
            throw new InvalidOperationException("A receipt has no unique values, so it cannot conflict");
    }
}
