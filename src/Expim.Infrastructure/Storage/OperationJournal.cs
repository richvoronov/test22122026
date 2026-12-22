using Expim.Application.Analytics;
using Expim.Domain;
using Expim.Domain.Analytics;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal sealed class OperationJournal(ExpimDbContext db) : IOperationJournal
{
    public async Task<IReadOnlyList<JournalEntry>> ReadAsync(
        Period period, Marketplace? marketplace, CancellationToken cancellationToken)
    {
        var (from, to) = (period.From, period.To);
        var operations = db.Operations.AsNoTracking()
            .Where(item => item.Date >= from && item.Date <= to && (marketplace == null || item.Marketplace == marketplace));

        var batches = await (
            from operation in operations
            join allocation in db.CostAllocations on operation.Id equals allocation.OperationId
            join receipt in db.Receipts on allocation.ReceiptId equals receipt.Id
            select new { allocation.OperationId, allocation.ReceiptId, receipt.Date, allocation.Quantity, receipt.UnitCost })
            .ToListAsync(cancellationToken);
        var byOperation = batches.ToLookup(
            item => item.OperationId,
            item => new UsedBatch(item.ReceiptId.Value, item.Date, item.Quantity, item.UnitCost.Kopecks));

        var rows = await operations.OrderByDescending(item => item.Date).ThenByDescending(item => item.Id).ToListAsync(cancellationToken);
        return [.. rows.Select(item => new JournalEntry(
            item.Id, item.ExternalId, item.Date, item.Marketplace, item.ProductId, item.Kind, item.Quantity,
            item.Amount.Kopecks, item.Commission.Kopecks, item.Logistics.Kopecks,
            [.. byOperation[item.Id].OrderBy(batch => batch.Date).ThenBy(batch => batch.ReceiptId)]))];
    }
}
