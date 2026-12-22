namespace Expim.Domain.Analytics;

public enum ProductSignal
{
    Shortage,
    UnmatchedReturn,
    Loss,
    MarketplaceLoss,
    LowMargin,
    HighReturns,
    HighAdvertising,
}

// Units whose cost is unknown: sold without a receipt, or returned without a sale to take the cost from
public readonly record struct CostGap(int MissingUnits, int UnmatchedReturns)
{
    public bool IsEmpty => this == default;
}

public static class ProductSignals
{
    public const decimal LowMargin = 0.10m;
    public const decimal HighReturnRate = 0.15m;
    public const decimal HighAdvertisingShare = 0.20m;

    // A return rate means nothing on a handful of sales
    private const int MinUnitsForReturnRate = 10;

    public static IReadOnlyList<ProductSignal> Detect(ProfitAndLoss total, IReadOnlyCollection<ProfitAndLoss> byMarketplace, CostGap gap = default)
    {
        var signals = new List<ProductSignal>();

        if (!total.IsCostKnown)
            signals.Add(gap is { MissingUnits: 0, UnmatchedReturns: > 0 } ? ProductSignal.UnmatchedReturn : ProductSignal.Shortage);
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
