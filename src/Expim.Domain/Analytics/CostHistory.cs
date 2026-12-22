using Expim.Domain.Catalog;

namespace Expim.Domain.Analytics;

public sealed class CostHistory(IEnumerable<ProductCost> costs)
{
    private readonly ILookup<int, ProductCost> _byProduct = costs
        .OrderByDescending(cost => cost.EffectiveFrom)
        .ToLookup(cost => cost.ProductId);

    public long? UnitCostAt(int productId, DateOnly date) =>
        _byProduct[productId].FirstOrDefault(cost => cost.EffectiveFrom <= date)?.UnitCostKopecks;
}
