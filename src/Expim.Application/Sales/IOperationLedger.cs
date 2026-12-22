using Expim.Domain;
using Expim.Domain.Sales;

namespace Expim.Application.Sales;

public interface IOperationLedger
{
    // Corrections made to the returned operations are stored by the next TryRecordAsync
    Task<IReadOnlyDictionary<OperationKey, MarketplaceOperation>> FindAsync(
        Marketplace marketplace, IReadOnlyCollection<string> externalIds, CancellationToken cancellationToken);

    // Stores all or nothing; false means that someone has recorded one of these operations in the meantime
    Task<bool> TryRecordAsync(
        IReadOnlyCollection<MarketplaceOperation> added, ImportRecord import, CancellationToken cancellationToken);

    Task<bool> TryAddAsync(IReadOnlyCollection<MarketplaceOperation> operations, CancellationToken cancellationToken);

    // False: there is nothing with this number
    Task<bool> DeleteAsync(string number, CancellationToken cancellationToken);

    Task<int> ReadMissingUnitsAsync(OperationKey sale, CancellationToken cancellationToken);

    Task<IReadOnlyList<ImportRecord>> ReadRecentImportsAsync(int count, CancellationToken cancellationToken);
}
