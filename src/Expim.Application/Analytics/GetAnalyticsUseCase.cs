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

        var coverage = await figures.ReadCoverageAsync(marketplace, cancellationToken);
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
        var entries = await LoadAsync(period, marketplace, cancellationToken);
        var previousTotals = coverage.ComparableWith(period) is { } previous
            ? PnlDto.ForTotal(Sum(await LoadAsync(previous, marketplace, cancellationToken)))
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
            BuildProducts(entries, products, balances),
            StockOf(balances.SelectMany(batches => batches)));
    }

    // One sale without a batch makes the profit of its product unknown, so the whole product leaves the total
    private async Task<List<Entry>> LoadAsync(Period period, Marketplace? marketplace, CancellationToken cancellationToken)
    {
        var totals = await figures.ReadTotalsAsync(period, marketplace, cancellationToken);
        var uncosted = totals.Where(item => item.MissingUnits > 0).Select(item => item.ProductId).ToHashSet();
        return [.. totals.Select(item => new Entry(
            item.ProductId, item.Marketplace, item.Date, item.MissingUnits,
            ProfitAndLoss.From(item, !uncosted.Contains(item.ProductId))))];
    }

    private static IReadOnlyList<ProductDto> BuildProducts(
        List<Entry> entries, IReadOnlyDictionary<ProductId, Product> products, ILookup<ProductId, BatchBalance> balances)
    {
        var byProduct = entries.ToLookup(entry => entry.ProductId);
        return [.. byProduct.Select(group => group.Key)
            .Union(balances.Where(batches => batches.Any(batch => batch.Remaining > 0)).Select(batches => batches.Key))
            .Select(productId =>
            {
                var product = products[productId];
                var total = Sum(byProduct[productId]);
                var byMarketplace = ByMarketplace(byProduct[productId]);
                return new ProductDto(
                    product.Id.Value, product.Sku, product.Name, product.Category,
                    StockOf(balances[productId]), byProduct[productId].Sum(entry => entry.MissingUnits),
                    PnlDto.ForProduct(total),
                    [.. byMarketplace.Select(item => new MarketplacePnlDto(item.Marketplace, PnlDto.ForProduct(item.Pnl)))],
                    ProductSignals.Detect(total, [.. byMarketplace.Select(item => item.Pnl)]));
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

    private sealed record Entry(ProductId ProductId, Marketplace Marketplace, DateOnly Date, int MissingUnits, ProfitAndLoss Pnl);
}
