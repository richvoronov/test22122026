using Expim.Domain.Operations;

namespace Expim.Domain.Catalog;

public sealed class Product
{
    public int Id { get; init; }
    public required string Sku { get; init; }
    public required string Name { get; init; }
    public required string Category { get; init; }
    public List<Listing> Listings { get; init; } = [];
    public List<ProductCost> Costs { get; init; } = [];

    public Result<ProductCost> SetCost(DateOnly effectiveFrom, long unitCostKopecks)
    {
        if (unitCostKopecks is <= 0 or > Money.MaxKopecks)
            return new Failure("Себестоимость должна быть больше нуля и не больше миллиарда рублей");

        var cost = Costs.Find(item => item.EffectiveFrom == effectiveFrom);
        if (cost is null)
        {
            cost = new ProductCost { EffectiveFrom = effectiveFrom };
            Costs.Add(cost);
        }

        cost.UnitCostKopecks = unitCostKopecks;
        return cost;
    }
}

public sealed class Listing
{
    public int Id { get; init; }
    public int ProductId { get; init; }
    public required Marketplace Marketplace { get; init; }
    public required string ExternalSku { get; init; }
}

public sealed class ProductCost
{
    public int Id { get; init; }
    public int ProductId { get; init; }
    public required DateOnly EffectiveFrom { get; init; }
    public long UnitCostKopecks { get; set; }
}
