using Expim.Domain;
using Expim.Domain.Inventory;

namespace Expim.Application.Inventory;

public sealed class DeleteReceiptUseCase(IReceiptLedger receipts)
{
    public async Task<Result<ReceiptId>> ExecuteAsync(ReceiptId receiptId, CancellationToken cancellationToken) =>
        await receipts.DeleteAsync(receiptId, cancellationToken)
            ? receiptId
            : new Failure("Поступление не найдено", FailureKind.NotFound);
}
