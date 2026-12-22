using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Inventory;

namespace Expim.Application.Inventory;

public sealed class AddReceiptUseCase(IProductCatalog catalog, IReceiptLedger receipts, TimeProvider clock)
{
    public async Task<Result<ReceiptId>> ExecuteAsync(
        ProductId productId, DateOnly date, int quantity, long unitCostKopecks, CancellationToken cancellationToken)
    {
        if (!await catalog.ContainsAsync(productId, cancellationToken))
            return new Failure("Товар не найден", FailureKind.NotFound);

        var unitCost = UnitCost.FromKopecks(unitCostKopecks);
        if (unitCost.Failed)
            return unitCost.Failure;

        var receipt = Receipt.Create(
            productId, date, quantity, unitCost.Value, DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime));
        if (receipt.Failed)
            return receipt.Failure;

        await receipts.AddAsync([receipt.Value], cancellationToken);
        return receipt.Value.Id;
    }
}
