using Expim.Domain.Analytics;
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
        product.SetCost(December, 550_00);
        product.SetCost(November, 500_00);
        var history = new CostHistory(product.Costs);

        Assert.Null(history.UnitCostAt(product.Id, November.AddDays(-1)));
        Assert.Equal(500_00, history.UnitCostAt(product.Id, December.AddDays(-1)));
        Assert.Equal(550_00, history.UnitCostAt(product.Id, December));
    }

    [Fact]
    public void Cost_on_the_same_date_is_replaced()
    {
        var product = NewProduct();
        product.SetCost(December, 550_00);
        product.SetCost(December, 560_00);

        Assert.Equal(560_00, Assert.Single(product.Costs).UnitCostKopecks);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(Money.MaxKopecks + 1)]
    public void Cost_outside_the_allowed_range_is_rejected(long kopecks)
    {
        var product = NewProduct();

        Assert.True(product.SetCost(December, kopecks).Failed);
        Assert.Empty(product.Costs);
    }

    private static Product NewProduct() => new() { Sku = "KTC-001", Name = "Контейнеры", Category = "Кухня" };
}
