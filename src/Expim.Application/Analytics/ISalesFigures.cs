using Expim.Domain;
using Expim.Domain.Analytics;

namespace Expim.Application.Analytics;

// Storage folds operations into daily totals, so memory does not grow with the number of orders
public interface ISalesFigures
{
    Task<DataCoverage?> ReadCoverageAsync(Marketplace? marketplace, CancellationToken cancellationToken);

    Task<IReadOnlyList<OperationTotals>> ReadTotalsAsync(
        Period period, Marketplace? marketplace, CancellationToken cancellationToken);
}
