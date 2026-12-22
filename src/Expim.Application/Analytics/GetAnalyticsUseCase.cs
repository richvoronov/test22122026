using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Analytics;
using Expim.Domain.Catalog;

namespace Expim.Application.Analytics;

public sealed class GetAnalyticsUseCase(ISalesFigures figures, IStockFigures stock, IProductCatalog catalog)
{
    public const int DefaultDays = 30;

    public async Task<Result<AnalyticsReport?>> ExecuteAsync(
        DateOnly? from, DateOnly? to, int days, Marketplace? marketplace, CancellationToken cancellationToken)
    {
        if (days is < 1 or > Period.MaxDays)
            return new Failure($"Период должен быть от 1 до {Period.MaxDays} дней");

        // The warehouse is shared, so a marketplace filter must not move the period and the stock with it
        var coverage = await figures.ReadCoverageAsync(null, cancellationToken);
        if (coverage is null)
            return (AnalyticsReport?)null;

        var periodTo = to ?? coverage.To;
        var requestedFrom = DateOnly.FromDayNumber(Math.Max(0, periodTo.DayNumber - days + 1));
        var periodFrom = from ?? (requestedFrom < coverage.From && coverage.From <= periodTo ? coverage.From : requestedFrom);
        var created = Period.Create(periodFrom, periodTo);
        if (created.Failed)
            return created.Failure;

        var period = created.Value;
        var products = await catalog.ReadAllAsync(cancellationToken);
        var (entries, gaps) = await LoadAsync(period, marketplace, cancellationToken);
        var ownCoverage = marketplace is null ? coverage : await figures.ReadCoverageAsync(marketplace, cancellationToken);
        var previousTotals = ownCoverage?.ComparableWith(period) is { } previous
            ? PnlDto.ForTotal(Sum((await LoadAsync(previous, marketplace, cancellationToken)).Entries))
            : null;
        var balances = (await stock.ReadBalancesAsync(period.To, cancellationToken)).ToLookup(batch => batch.ProductId);

        var byDay = entries.ToLookup(entry => entry.Date);
        return new AnalyticsReport(
            period.From, period.To, coverage.From, coverage.To,
            PnlDto.ForTotal(Sum(entries)), previousTotals,
            [.. ByMarketplace(entries).Select(item => new MarketplacePnlDto(item.Marketplace, PnlDto.ForTotal(item.Pnl)))],
            [.. period.EachDay().Select(day =>
            {
                var pnl = Sum(byDay[day]);
                return new DayDto(day, pnl.Revenue, pnl.Profit);
            })],
            BuildProducts(entries, gaps, products, balances),
            StockOf(balances.SelectMany(batches => batches)));
    }

    // One unit of unknown cost makes the profit of its product unknown on every marketplace: the batches are shared
    private async Task<(List<Entry> Entries, IReadOnlyDictionary<ProductId, CostGap> Gaps)> LoadAsync(
        Period period, Marketplace? marketplace, CancellationToken cancellationToken)
    {
        var totals = await figures.ReadTotalsAsync(period, cancellationToken);
        var gaps = totals.Where(item => !item.Gap.IsEmpty).GroupBy(item => item.ProductId).ToDictionary(
            group => group.Key,
            group => new CostGap(group.Sum(item => item.Gap.MissingUnits), group.Sum(item => item.Gap.UnmatchedReturns)));
        return (
            [.. totals
                .Where(item => marketplace is null || item.Marketplace == marketplace)
                .Select(item => new Entry(
                    item.ProductId, item.Marketplace, item.Date, ProfitAndLoss.From(item, !gaps.ContainsKey(item.ProductId))))],
            gaps);
    }

    private static IReadOnlyList<ProductDto> BuildProducts(
        List<Entry> entries, IReadOnlyDictionary<ProductId, CostGap> gaps,
        IReadOnlyDictionary<ProductId, Product> products, ILookup<ProductId, BatchBalance> balances)
    {
        var byProduct = entries.ToLookup(entry => entry.ProductId);
        return [.. byProduct.Select(group => group.Key)
            .Union(balances.Where(batches => batches.Any(batch => batch.Remaining > 0)).Select(batches => batches.Key))
            .Select(productId =>
            {
                var product = products[productId];
                var gap = gaps.GetValueOrDefault(productId);
                var total = Sum(byProduct[productId]);
                var byMarketplace = ByMarketplace(byProduct[productId]);
                return new ProductDto(
                    product.Id.Value, product.Sku, product.Name, product.Category,
                    StockOf(balances[productId]), gap.MissingUnits, gap.UnmatchedReturns,
                    PnlDto.ForProduct(total),
                    [.. byMarketplace.Select(item => new MarketplacePnlDto(item.Marketplace, PnlDto.ForProduct(item.Pnl)))],
                    ProductSignals.Detect(total, [.. byMarketplace.Select(item => item.Pnl)], gap));
            })
            .OrderByDescending(product => product.Pnl.Revenue)];
    }

    private static StockDto StockOf(IEnumerable<BatchBalance> batches) => batches.Aggregate(
        new StockDto(0, 0),
        (total, batch) => new StockDto(total.Units + batch.Remaining, total.Value + batch.Remaining * batch.UnitCost));

    private static List<(Marketplace Marketplace, ProfitAndLoss Pnl)> ByMarketplace(IEnumerable<Entry> entries) =>
        [.. entries.GroupBy(entry => entry.Marketplace).OrderBy(group => group.Key).Select(group => (group.Key, Sum(group)))];

    private static ProfitAndLoss Sum(IEnumerable<Entry> entries) =>
        entries.Aggregate(ProfitAndLoss.Empty, (total, entry) => total + entry.Pnl);

    private sealed record Entry(ProductId ProductId, Marketplace Marketplace, DateOnly Date, ProfitAndLoss Pnl);
}
