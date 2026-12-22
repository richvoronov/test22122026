using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Inventory;

namespace Expim.Application.Inventory;

public sealed class AddReceiptUseCase(IProductCatalog catalog, IReceiptLedger receipts, TimeProvider clock)
{
    public async Task<Result<Receipt>> ExecuteAsync(
        Guid requestId, ProductId productId, DateOnly date, int quantity, long unitCostKopecks, CancellationToken cancellationToken)
    {
        if (!await catalog.ContainsAsync(productId, cancellationToken))
            return new Failure("Товар не найден", FailureKind.NotFound);

        var unitCost = UnitCost.FromKopecks(unitCostKopecks);
        if (unitCost.Failed)
            return unitCost.Failure;

        var receipt = Receipt.Create(
            requestId, productId, date, quantity, unitCost.Value, DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime));
        if (receipt.Failed)
            return receipt.Failure;

        _ = await receipts.TryAddAsync(receipt.Value, cancellationToken);
        return receipt;
    }
}
