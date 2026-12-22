using Expim.Domain;
using Expim.Domain.Analytics;
using Expim.Domain.Sales;

namespace Expim.Application.Analytics;

public interface IOperationJournal
{
    Task<IReadOnlyList<JournalEntry>> ReadAsync(Period period, Marketplace? marketplace, CancellationToken cancellationToken);
}

public sealed record JournalEntry(
    long Id, string Number, DateOnly Date, Marketplace Marketplace, ProductId ProductId, OperationKind Kind,
    int Quantity, long Amount, long Commission, long Logistics, IReadOnlyList<UsedBatch> Batches);

// Negative quantity: a return put the units back into the batch
public sealed record UsedBatch(int ReceiptId, DateOnly Date, int Quantity, long UnitCost);
