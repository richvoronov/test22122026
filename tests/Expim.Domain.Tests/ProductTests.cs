using Expim.Domain.Catalog;

namespace Expim.Domain.Tests;

public sealed class ProductTests
{
    [Theory]
    [InlineData("", "Контейнеры", "Кухня")]
    [InlineData("KTC-001", " ", "Кухня")]
    [InlineData("KTC-001", "Контейнеры", "")]
    public void Product_without_required_text_is_rejected(string sku, string name, string category) =>
        Assert.True(Product.Create(sku, name, category).Failed);

    [Fact]
    public void Listing_is_unique_within_its_marketplace()
    {
        var product = Product.Create("KTC-001", "Контейнеры", "Кухня").Value;

        Assert.False(product.ListOn(Marketplace.Ozon, "111").Failed);
        Assert.False(product.ListOn(Marketplace.Wildberries, "111").Failed);
        Assert.True(product.ListOn(Marketplace.Ozon, "111").Failed);
        Assert.True(product.ListOn(Marketplace.Ozon, "").Failed);
        Assert.Equal(2, product.Listings.Count);
    }
}
