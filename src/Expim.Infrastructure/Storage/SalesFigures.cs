using Expim.Application.Analytics;
using Expim.Domain;
using Expim.Domain.Analytics;
using Expim.Domain.Sales;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal sealed class SalesFigures(ExpimDbContext db) : ISalesFigures
{
    public async Task<DataCoverage?> ReadCoverageAsync(Marketplace? marketplace, CancellationToken cancellationToken)
    {
        var byMarketplace = await db.Operations
            .Where(item => marketplace == null || item.Marketplace == marketplace)
            .GroupBy(item => item.Marketplace)
            .Select(group => new { From = group.Min(item => item.Date), To = group.Max(item => item.Date) })
            .ToListAsync(cancellationToken);
        var firstReceipt = await db.Receipts.MinAsync(receipt => (DateOnly?)receipt.Date, cancellationToken);
        var lastReceipt = await db.Receipts.MaxAsync(receipt => (DateOnly?)receipt.Date, cancellationToken);

        return DataCoverage.Of(
            [.. byMarketplace.Select(item => (item.From, item.To))],
            firstReceipt is { } from && lastReceipt is { } to ? (from, to) : null);
    }

    public async Task<IReadOnlyList<OperationTotals>> ReadTotalsAsync(
        Period period, Marketplace? marketplace, CancellationToken cancellationToken)
    {
        var rows = await db.Database.SqlQueryRaw<TotalsRow>(
            SqlQueries.SalesTotals,
            new SqliteParameter("@from", period.From),
            new SqliteParameter("@to", period.To),
            new SqliteParameter("@marketplace", (object?)marketplace?.ToString() ?? DBNull.Value)).ToListAsync(cancellationToken);

        return [.. rows.Select(row => new OperationTotals(
            new ProductId(row.ProductId), Enum.Parse<Marketplace>(row.Marketplace), row.Date, Enum.Parse<OperationKind>(row.Kind),
            row.Quantity, row.Amount, row.Commission, row.Logistics, row.Cost, row.CostedUnits))];
    }

    private sealed record TotalsRow(
        int ProductId, string Marketplace, DateOnly Date, string Kind, int Quantity,
        long Amount, long Commission, long Logistics, long Cost, int CostedUnits);
}
