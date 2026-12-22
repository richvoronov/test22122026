using Expim.Domain.Analytics;
using Expim.Domain.Sales;

namespace Expim.Domain.Tests;

public sealed class ProductSignalsTests
{
    [Fact]
    public void Healthy_product_has_no_signals() => Assert.Empty(Detect(Sale(cost: 500_00)));

    [Theory]
    [InlineData(900_00, false)]
    [InlineData(900_01, true)]
    [InlineData(1000_00, true)]
    public void Margin_below_ten_percent_is_low(long cost, bool isLow) =>
        Assert.Equal(isLow ? [ProductSignal.LowMargin] : [], Detect(Sale(cost)));

    [Fact]
    public void Loss_replaces_low_margin() => Assert.Equal([ProductSignal.Loss], Detect(Sale(cost: 1000_01)));

    [Fact]
    public void Shortage_hides_profit_signals() => Assert.Equal([ProductSignal.Shortage], Detect(Sale(cost: null)));

    [Fact]
    public void Profitable_product_shows_a_loss_on_one_marketplace()
    {
        var signals = ProductSignals.Detect(Sale(cost: 200_00) + Sale(cost: 1100_00), [Sale(cost: 200_00), Sale(cost: 1100_00)]);

        Assert.Equal([ProductSignal.MarketplaceLoss], signals);
    }

    [Theory]
    [InlineData(20, 3, false)]
    [InlineData(20, 4, true)]
    [InlineData(10, 2, true)]
    [InlineData(9, 9, false)]
    public void Return_rate_counts_from_ten_sold_units(int sold, int returned, bool isHigh)
    {
        var pnl = Entry(OperationKind.Sale, sold, sold * 1000_00, 100_00) + Entry(OperationKind.Return, returned, 0, 100_00);

        Assert.Equal(isHigh, Detect(pnl).Contains(ProductSignal.HighReturns));
    }

    [Theory]
    [InlineData(200_00, false)]
    [InlineData(200_10, true)]
    public void Advertising_above_a_fifth_of_revenue_is_high(long advertising, bool isHigh)
    {
        var pnl = Sale(cost: 100_00) + Entry(OperationKind.Advertising, 0, advertising, 100_00);

        Assert.Equal(isHigh, Detect(pnl).Contains(ProductSignal.HighAdvertising));
    }

    private static IReadOnlyList<ProductSignal> Detect(ProfitAndLoss pnl) => ProductSignals.Detect(pnl, [pnl]);

    private static ProfitAndLoss Sale(long? cost) => Entry(OperationKind.Sale, 1, 1000_00, cost);

    private static ProfitAndLoss Entry(OperationKind kind, int quantity, long amount, long? cost) =>
        ProfitAndLoss.From(
            new OperationTotals(new ProductId(1), Marketplace.Ozon, new DateOnly(2026, 12, 1), kind, quantity, amount, 0, 0, SignedCost(kind, quantity, cost), quantity),
            isCostKnown: cost is not null);

    private static long SignedCost(OperationKind kind, int quantity, long? cost) =>
        (kind == OperationKind.Return ? -quantity : quantity) * (cost ?? 0);
}
