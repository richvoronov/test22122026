using Expim.Application.Storage;
using Expim.Domain;
using Expim.Domain.Analytics;
using Expim.Domain.Operations;
using Microsoft.EntityFrameworkCore;

namespace Expim.Application.Analytics;

public sealed class GetAnalyticsUseCase(ExpimDbContext db)
{
    public const int DefaultDays = 30;

    public async Task<Result<AnalyticsReport?>> ExecuteAsync(
        DateOnly? from, DateOnly? to, int days, Marketplace? marketplace, CancellationToken cancellationToken)
    {
        if (days is < 1 or > Period.MaxDays)
            return new Failure($"Период должен быть от 1 до {Period.MaxDays} дней");

        var coverage = await db.Operations
            .Where(item => marketplace == null || item.Marketplace == marketplace)
            .GroupBy(item => item.Marketplace)
            .Select(group => new { From = group.Min(item => item.Date), To = group.Max(item => item.Date) })
            .ToListAsync(cancellationToken);
        if (coverage.Count == 0)
            return (AnalyticsReport?)null;

        var (dataFrom, dataTo) = (coverage.Min(item => item.From), coverage.Max(item => item.To));
        var periodTo = to ?? dataTo;
        var periodFrom = from ?? DateOnly.FromDayNumber(Math.Max(0, periodTo.DayNumber - days + 1));
        var created = Period.Create(periodFrom, periodTo);
        if (created.Failed)
            return created.Failure;

        var period = created.Value;
        var costs = new CostHistory(await db.ProductCosts.AsNoTracking().ToListAsync(cancellationToken));
        var entries = await LoadAsync(period, marketplace, costs, cancellationToken);

        // Days that miss a marketplace, in either period, would show fake growth or decline
        var previousTotals = period.Previous() is { } previous
            && previous.From >= coverage.Max(item => item.From) && period.To <= coverage.Min(item => item.To)
            ? PnlDto.ForTotal(Sum(await LoadAsync(previous, marketplace, costs, cancellationToken)))
            : null;

        var byDay = entries.ToLookup(entry => entry.Date);
        return new AnalyticsReport(
            period.From, period.To, dataFrom, dataTo,
            PnlDto.ForTotal(Sum(entries)), previousTotals,
            [.. ByMarketplace(entries).Select(item => new MarketplacePnlDto(item.Marketplace, PnlDto.ForTotal(item.Pnl)))],
            [.. period.EachDay().Select(day =>
            {
                var pnl = Sum(byDay[day]);
                return new DayDto(day, pnl.Revenue, pnl.Profit);
            })],
            await BuildProductsAsync(entries, costs, period.To, cancellationToken));
    }

    private async Task<List<Entry>> LoadAsync(
        Period period, Marketplace? marketplace, CostHistory costs, CancellationToken cancellationToken)
    {
        var (from, to) = (period.From, period.To);

        // SQL folds orders into product, marketplace, day and kind, so memory does not grow with orders
        var totals = await db.Operations
            .Where(item => item.Date >= from && item.Date <= to)
            .Where(item => marketplace == null || item.Marketplace == marketplace)
            .GroupBy(item => new { item.ProductId, item.Marketplace, item.Date, item.Kind })
            .Select(group => new OperationTotals(
                group.Key.ProductId, group.Key.Marketplace, group.Key.Date, group.Key.Kind,
                group.Sum(item => item.Quantity), group.Sum(item => item.AmountKopecks),
                group.Sum(item => item.CommissionKopecks), group.Sum(item => item.LogisticsKopecks)))
            .ToListAsync(cancellationToken);

        return [.. totals.Select(item => new Entry(
            item.ProductId, item.Marketplace, item.Date,
            ProfitAndLoss.From(item, costs.UnitCostAt(item.ProductId, item.Date))))];
    }

    private async Task<IReadOnlyList<ProductDto>> BuildProductsAsync(
        List<Entry> entries, CostHistory costs, DateOnly costDate, CancellationToken cancellationToken)
    {
        var products = await db.Products.AsNoTracking().Include(product => product.Costs)
            .ToDictionaryAsync(product => product.Id, cancellationToken);

        return [.. entries.GroupBy(entry => entry.ProductId).Select(group =>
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
    }

    private static List<(Marketplace Marketplace, ProfitAndLoss Pnl)> ByMarketplace(IEnumerable<Entry> entries) =>
        [.. entries.GroupBy(entry => entry.Marketplace).OrderBy(group => group.Key).Select(group => (group.Key, Sum(group)))];

    private static ProfitAndLoss Sum(IEnumerable<Entry> entries) =>
        entries.Aggregate(ProfitAndLoss.Empty, (total, entry) => total + entry.Pnl);

    private sealed record Entry(int ProductId, Marketplace Marketplace, DateOnly Date, ProfitAndLoss Pnl);
}
