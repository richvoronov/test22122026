using Expim.Domain.Analytics;
using Expim.Domain.Sales;

namespace Expim.Domain.Tests;

public sealed class ProfitAndLossTests
{
    private const long UnitCost = 300_00;

    [Fact]
    public void Profit_is_revenue_minus_every_expense()
    {
        var pnl = Sum(
            Entry(OperationKind.Sale, quantity: 2, amount: 2000_00, commission: 340_00, logistics: 150_00),
            Entry(OperationKind.Advertising, amount: 100_00),
            Entry(OperationKind.Storage, amount: 10_00),
            Entry(OperationKind.OtherFee, amount: 40_00));

        Assert.Equal(2000_00 - 340_00 - 150_00 - 100_00 - 10_00 - 40_00, pnl.Payout);
        Assert.Equal(pnl.Payout - 2 * UnitCost, pnl.Profit);
        Assert.Equal(0.38m, pnl.Margin);
        Assert.Equal(0.05m, pnl.AdvertisingShare);
    }

    [Fact]
    public void Returned_sale_leaves_only_logistics_as_a_loss()
    {
        var pnl = Sum(
            Entry(OperationKind.Sale, quantity: 1, amount: 1000_00, commission: 170_00, logistics: 80_00),
            Entry(OperationKind.Return, quantity: 1, amount: 1000_00, commission: 170_00, logistics: 50_00));

        Assert.Equal(-130_00, pnl.Profit);
        Assert.Equal(0, pnl.Revenue);
        Assert.Null(pnl.Margin);
        Assert.Equal(1m, pnl.ReturnRate);
    }

    [Fact]
    public void Profit_ignores_operations_without_a_cost()
    {
        var costed = Entry(OperationKind.Sale, quantity: 1, amount: 1000_00, commission: 170_00, logistics: 80_00);
        var uncosted = Entry(OperationKind.Sale, quantity: 1, amount: 5000_00, commission: 850_00, logistics: 80_00, unitCost: null);

        var pnl = costed + uncosted;

        Assert.False(pnl.IsCostKnown);
        Assert.Equal(costed.Profit, pnl.Profit);
        Assert.Equal(costed.Margin, pnl.Margin);
        Assert.Equal(6000_00, pnl.Revenue);
        Assert.Equal(5000_00, pnl.UncostedRevenue);
    }

    [Fact]
    public void Sum_keeps_every_field()
    {
        var pnl = Sum(
            Entry(OperationKind.Sale, quantity: 3, amount: 900_00, commission: 90_00, logistics: 30_00),
            Entry(OperationKind.Return, quantity: 1, amount: 300_00, commission: 30_00, logistics: 20_00),
            Entry(OperationKind.Advertising, amount: 40_00),
            Entry(OperationKind.Storage, amount: 5_00),
            Entry(OperationKind.OtherFee, amount: 7_00));

        Assert.Equal((3, 1), (pnl.SoldUnits, pnl.ReturnedUnits));
        Assert.Equal((600_00, 60_00, 50_00), (pnl.Revenue, pnl.Commission, pnl.Logistics));
        Assert.Equal((40_00, 5_00, 7_00), (pnl.Advertising, pnl.Storage, pnl.OtherFees));
        Assert.Equal(2 * UnitCost, pnl.CostOfGoods);
    }

    private static ProfitAndLoss Sum(params ProfitAndLoss[] entries) =>
        entries.Aggregate(ProfitAndLoss.Empty, (total, entry) => total + entry);

    private static ProfitAndLoss Entry(
        OperationKind kind, int quantity = 0, long amount = 0, long commission = 0, long logistics = 0,
        long? unitCost = UnitCost) =>
        ProfitAndLoss.From(
            new OperationTotals(new ProductId(1), Marketplace.Ozon, new DateOnly(2026, 12, 1), kind, quantity, amount, commission, logistics,
                (kind == OperationKind.Return ? -quantity : quantity) * (unitCost ?? 0), quantity),
            isCostKnown: unitCost is not null);
}
