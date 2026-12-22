using Expim.Domain.Catalog;

namespace Expim.Domain.Tests;

public sealed class ProductCostTests
{
    private static readonly DateOnly November = new(2026, 11, 1);
    private static readonly DateOnly December = new(2026, 12, 1);

    [Fact]
    public void Cost_applies_from_its_date_until_the_next_one()
    {
        var product = NewProduct();
        SetCost(product, December, 550_00);
        SetCost(product, November, 500_00);

        Assert.Null(product.UnitCostAt(November.AddDays(-1)));
        Assert.Equal(500_00, product.UnitCostAt(December.AddDays(-1))?.Kopecks);
        Assert.Equal(550_00, product.UnitCostAt(December)?.Kopecks);
    }

    [Fact]
    public void Cost_on_the_same_date_is_replaced()
    {
        var product = NewProduct();
        SetCost(product, December, 550_00);
        SetCost(product, December, 560_00);

        Assert.Equal(560_00, Assert.Single(product.Costs).UnitCost.Kopecks);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(Money.MaxKopecks + 1)]
    public void Cost_outside_the_allowed_range_is_rejected(long kopecks) =>
        Assert.True(UnitCost.FromKopecks(kopecks).Failed);

    private static Product NewProduct() => Product.Create("KTC-001", "Контейнеры", "Кухня").Value;

    private static void SetCost(Product product, DateOnly from, long kopecks) =>
        product.SetCost(from, UnitCost.FromKopecks(kopecks).Value);
}
