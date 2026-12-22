using Expim.Application.Analytics;
using Expim.Domain;
using Expim.Domain.Analytics;
using Expim.Domain.Sales;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal sealed class SalesFigures(ExpimDbContext db) : ISalesFigures
{
    public async Task<DataCoverage?> ReadCoverageAsync(Marketplace? marketplace, CancellationToken cancellationToken)
    {
        var byMarketplace = await OperationsOf(marketplace)
            .GroupBy(item => item.Marketplace)
            .Select(group => new { From = group.Min(item => item.Date), To = group.Max(item => item.Date) })
            .ToListAsync(cancellationToken);

        return DataCoverage.Of([.. byMarketplace.Select(item => (item.From, item.To))]);
    }

    public async Task<IReadOnlyList<OperationTotals>> ReadTotalsAsync(
        Period period, Marketplace? marketplace, CancellationToken cancellationToken)
    {
        var (from, to) = (period.From, period.To);
        return await OperationsOf(marketplace)
            .Where(item => item.Date >= from && item.Date <= to)
            .GroupBy(item => new { item.ProductId, item.Marketplace, item.Date, item.Kind })
            .Select(group => new OperationTotals(
                group.Key.ProductId, group.Key.Marketplace, group.Key.Date, group.Key.Kind,
                group.Sum(item => item.Quantity), group.Sum(item => item.Amount.Kopecks),
                group.Sum(item => item.Commission.Kopecks), group.Sum(item => item.Logistics.Kopecks)))
            .ToListAsync(cancellationToken);
    }

    private IQueryable<MarketplaceOperation> OperationsOf(Marketplace? marketplace) =>
        db.Operations.Where(item => marketplace == null || item.Marketplace == marketplace);
}
