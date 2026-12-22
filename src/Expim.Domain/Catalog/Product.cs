namespace Expim.Domain.Catalog;

public sealed class Product
{
    private readonly List<Listing> _listings = [];
    private readonly List<ProductCost> _costs = [];

    private Product(string sku, string name, string category)
    {
        Sku = sku;
        Name = name;
        Category = category;
    }

    public ProductId Id { get; private set; }
    public string Sku { get; private set; }
    public string Name { get; private set; }
    public string Category { get; private set; }
    public IReadOnlyList<Listing> Listings => _listings;
    public IReadOnlyList<ProductCost> Costs => _costs;

    public static Result<Product> Create(string sku, string name, string category)
    {
        if (string.IsNullOrWhiteSpace(sku))
            return new Failure("У товара не указан артикул");
        if (string.IsNullOrWhiteSpace(name))
            return new Failure("У товара не указано название");
        if (string.IsNullOrWhiteSpace(category))
            return new Failure("У товара не указана категория");
        return new Product(sku, name, category);
    }

    public Result<Listing> ListOn(Marketplace marketplace, string externalSku)
    {
        if (string.IsNullOrWhiteSpace(externalSku))
            return new Failure("Не указан артикул площадки");
        if (_listings.Exists(item => item.Marketplace == marketplace && item.ExternalSku == externalSku))
            return new Failure($"Артикул «{externalSku}» уже привязан к товару");

        var listing = new Listing(marketplace, externalSku);
        _listings.Add(listing);
        return listing;
    }

    public ProductCost SetCost(DateOnly effectiveFrom, UnitCost unitCost)
    {
        var cost = _costs.Find(item => item.EffectiveFrom == effectiveFrom);
        if (cost is null)
        {
            cost = new ProductCost(effectiveFrom, unitCost);
            _costs.Add(cost);
        }

        cost.UnitCost = unitCost;
        return cost;
    }

    public UnitCost? UnitCostAt(DateOnly date) =>
        _costs.Where(cost => cost.EffectiveFrom <= date).MaxBy(cost => cost.EffectiveFrom)?.UnitCost;
}

public sealed class Listing
{
    internal Listing(Marketplace marketplace, string externalSku)
    {
        Marketplace = marketplace;
        ExternalSku = externalSku;
    }

    public Marketplace Marketplace { get; private set; }
    public string ExternalSku { get; private set; }
}

public sealed class ProductCost
{
    private static readonly DateOnly EarliestDate = new(2015, 1, 1);

    internal ProductCost(DateOnly effectiveFrom, UnitCost unitCost)
    {
        EffectiveFrom = effectiveFrom;
        UnitCost = unitCost;
    }

    public DateOnly EffectiveFrom { get; private set; }
    public UnitCost UnitCost { get; internal set; }

    // A mistyped year would silently never apply; a price agreed for next season is fine
    public static bool IsPlausibleDate(DateOnly date, DateOnly today) =>
        date >= EarliestDate && date <= today.AddYears(1);
}
