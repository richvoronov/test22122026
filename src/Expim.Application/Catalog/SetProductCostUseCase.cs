using Expim.Domain;
using Expim.Domain.Catalog;

namespace Expim.Application.Catalog;

// Until the purchasing module exists a person enters the cost; later a goods receipt will call this
public sealed class SetProductCostUseCase(IProductCatalog catalog, TimeProvider clock)
{
    public async Task<Result<ProductCost>> ExecuteAsync(
        ProductId productId, DateOnly effectiveFrom, long unitCostKopecks, CancellationToken cancellationToken)
    {
        var product = await catalog.FindAsync(productId, cancellationToken);
        if (product is null)
            return new Failure("Товар не найден", FailureKind.NotFound);

        var unitCost = UnitCost.FromKopecks(unitCostKopecks);
        if (unitCost.Failed)
            return unitCost.Failure;

        if (!ProductCost.IsPlausibleDate(effectiveFrom, DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime)))
            return new Failure("Дата начала слишком давняя или дальше года вперёд");

        var cost = product.SetCost(effectiveFrom, unitCost.Value);
        return await catalog.TrySaveAsync(cancellationToken)
            ? cost
            : new Failure("Себестоимость на эту дату только что внёс кто-то ещё. Обновите страницу", FailureKind.Conflict);
    }
}
