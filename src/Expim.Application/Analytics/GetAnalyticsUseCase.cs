using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Analytics;
using Expim.Domain.Catalog;

namespace Expim.Application.Analytics;

public sealed class GetAnalyticsUseCase(ISalesFigures figures, IProductCatalog catalog)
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
        var periodFrom = from ?? DateOnly.FromDayNumber(Math.Max(0, periodTo.DayNumber - days + 1));
        var created = Period.Create(periodFrom, periodTo);
        if (created.Failed)
            return created.Failure;

        var period = created.Value;
        var products = await catalog.ReadAllAsync(cancellationToken);
        var costs = new CostHistory(products.Values.SelectMany(product => product.Costs));
        var entries = await LoadAsync(period, marketplace, costs, cancellationToken);
        var previousTotals = coverage.ComparableWith(period) is { } previous
            ? PnlDto.ForTotal(Sum(await LoadAsync(previous, marketplace, costs, cancellationToken)))
            : null;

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
            BuildProducts(entries, products, costs, period.To));
    }

    private async Task<List<Entry>> LoadAsync(
        Period period, Marketplace? marketplace, CostHistory costs, CancellationToken cancellationToken)
    {
        var totals = await figures.ReadTotalsAsync(period, marketplace, cancellationToken);
        return [.. totals.Select(item => new Entry(
            item.ProductId, item.Marketplace, item.Date,
            ProfitAndLoss.From(item, costs.UnitCostAt(item.ProductId, item.Date))))];
    }

    private static IReadOnlyList<ProductDto> BuildProducts(
        List<Entry> entries, IReadOnlyDictionary<int, Product> products, CostHistory costs, DateOnly costDate) =>
        [.. entries.GroupBy(entry => entry.ProductId).Select(group =>
        {
            var product = products[group.Key];
            var total = Sum(group);
            var byMarketplace = ByMarketplace(group);
            return new ProductDto(
                product.Id, product.Sku, product.Name, product.Category,
                costs.UnitCostAt(product.Id, costDate),
                [.. product.Costs.OrderByDescending(cost => cost.EffectiveFrom).Select(cost => new CostDto(cost.EffectiveFrom, cost.UnitCostKopecks))],
                PnlDto.ForProduct(total),
                [.. byMarketplace.Select(item => new MarketplacePnlDto(item.Marketplace, PnlDto.ForProduct(item.Pnl)))],
                ProductSignals.Detect(total, [.. byMarketplace.Select(item => item.Pnl)]));
        }).OrderByDescending(product => product.Pnl.Revenue)];

    private static List<(Marketplace Marketplace, ProfitAndLoss Pnl)> ByMarketplace(IEnumerable<Entry> entries) =>
        [.. entries.GroupBy(entry => entry.Marketplace).OrderBy(group => group.Key).Select(group => (group.Key, Sum(group)))];

    private static ProfitAndLoss Sum(IEnumerable<Entry> entries) =>
        entries.Aggregate(ProfitAndLoss.Empty, (total, entry) => total + entry.Pnl);

    private sealed record Entry(int ProductId, Marketplace Marketplace, DateOnly Date, ProfitAndLoss Pnl);
}
