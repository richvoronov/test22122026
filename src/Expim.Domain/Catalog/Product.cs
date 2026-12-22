namespace Expim.Domain.Catalog;

public sealed class Product
{
    private readonly List<Listing> _listings = [];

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
