using Expim.Application.Analytics;
using Expim.Domain;
using Expim.Domain.Inventory;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal sealed class StockFigures(ExpimDbContext db) : IStockFigures
{
    public async Task<IReadOnlyList<BatchBalance>> ReadBalancesAsync(DateOnly endOfDay, CancellationToken cancellationToken)
    {
        var rows = await db.Database
            .SqlQueryRaw<BalanceRow>(SqlQueries.StockBalances, new SqliteParameter("@date", endOfDay))
            .ToListAsync(cancellationToken);

        return [.. rows.Select(row => new BatchBalance(
            new ReceiptId(row.ReceiptId), new ProductId(row.ProductId), row.Date, row.Quantity, row.UnitCost, row.Remaining))];
    }

    private sealed record BalanceRow(int ReceiptId, int ProductId, DateOnly Date, int Quantity, long UnitCost, int Remaining);
}
