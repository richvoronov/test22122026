using Expim.Domain;
using Expim.Domain.Analytics;

namespace Expim.Application.Analytics;

// The whole screen in one response, so totals, chart and table always come from the same data
public sealed record AnalyticsReport(
    DateOnly From, DateOnly To, DateOnly DataFrom, DateOnly DataTo,
    PnlDto Totals, PnlDto? PreviousTotals,
    IReadOnlyList<MarketplacePnlDto> Marketplaces,
    IReadOnlyList<DayDto> Days,
    IReadOnlyList<ProductDto> Products,
    StockDto Stock);

// Amounts are kopecks, shares go from 0 to 1
public sealed record PnlDto(
    int SoldUnits, int ReturnedUnits, long Revenue, long Commission, long Logistics, long Advertising,
    long Storage, long OtherFees, long CostOfGoods, long Payout, long UncostedRevenue, long UncostedContribution, bool IsCostKnown,
    long? Profit, decimal? Margin, decimal? ReturnRate, decimal? AdvertisingShare)
{
    public static PnlDto ForTotal(ProfitAndLoss pnl) => Map(pnl, pnl.Profit, pnl.Margin);

    // A partial profit misleads on a single product, so it stays unknown until every operation has a cost
    public static PnlDto ForProduct(ProfitAndLoss pnl) =>
        pnl.IsCostKnown ? Map(pnl, pnl.Profit, pnl.Margin) : Map(pnl, null, null);

    private static PnlDto Map(ProfitAndLoss pnl, long? profit, decimal? margin) => new(
        pnl.SoldUnits, pnl.ReturnedUnits, pnl.Revenue, pnl.Commission, pnl.Logistics, pnl.Advertising,
        pnl.Storage, pnl.OtherFees, pnl.CostOfGoods, pnl.Payout, pnl.UncostedRevenue, pnl.UncostedContribution, pnl.IsCostKnown,
        profit, Round(margin), Round(pnl.ReturnRate), Round(pnl.AdvertisingShare));

    private static decimal? Round(decimal? share) => share is { } value ? decimal.Round(value, 4) : null;
}

public sealed record MarketplacePnlDto(Marketplace Marketplace, PnlDto Pnl);

public sealed record DayDto(DateOnly Date, long Revenue, long Profit);

// Goods on hand at the end of the period, on all marketplaces: the warehouse is shared
public sealed record StockDto(int Units, long Value);

public sealed record ProductDto(
    int Id, string Sku, string Name, string Category, StockDto Stock, int MissingUnits, int UnmatchedReturns, PnlDto Pnl,
    IReadOnlyList<MarketplacePnlDto> Marketplaces, IReadOnlyList<ProductSignal> Signals);
