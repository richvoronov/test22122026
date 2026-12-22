namespace Expim.Domain.Analytics;

public enum ProductSignal
{
    MissingCost,
    Loss,
    MarketplaceLoss,
    LowMargin,
    HighReturns,
    HighAdvertising,
}

public static class ProductSignals
{
    public const decimal LowMargin = 0.10m;
    public const decimal HighReturnRate = 0.15m;
    public const decimal HighAdvertisingShare = 0.20m;

    // A return rate means nothing on a handful of sales
    private const int MinUnitsForReturnRate = 10;

    public static IReadOnlyList<ProductSignal> Detect(ProfitAndLoss total, IReadOnlyCollection<ProfitAndLoss> byMarketplace)
    {
        var signals = new List<ProductSignal>();

        if (!total.IsCostKnown)
            signals.Add(ProductSignal.MissingCost);
        else if (total.Profit < 0)
            signals.Add(ProductSignal.Loss);
        else
        {
            if (byMarketplace.Any(item => item.Profit < 0))
                signals.Add(ProductSignal.MarketplaceLoss);
            if (total.Margin < LowMargin)
                signals.Add(ProductSignal.LowMargin);
        }

        if (total.SoldUnits >= MinUnitsForReturnRate && total.ReturnRate > HighReturnRate)
            signals.Add(ProductSignal.HighReturns);
        if (total.AdvertisingShare > HighAdvertisingShare)
            signals.Add(ProductSignal.HighAdvertising);

        return signals;
    }
}
