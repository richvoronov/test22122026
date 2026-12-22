using Expim.Domain.Sales;

namespace Expim.Application.Sales;

public sealed class GetImportsUseCase(IOperationLedger ledger)
{
    private const int Limit = 10;

    public Task<IReadOnlyList<ImportRecord>> ExecuteAsync(CancellationToken cancellationToken) =>
        ledger.ReadRecentImportsAsync(Limit, cancellationToken);
}
