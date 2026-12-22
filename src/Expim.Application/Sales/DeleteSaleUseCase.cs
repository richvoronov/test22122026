using Expim.Domain;
using Expim.Domain.Sales;

namespace Expim.Application.Sales;

public sealed class DeleteSaleUseCase(IOperationLedger ledger)
{
    // A sale from a marketplace report would come back with the next import, so only manual ones can go
    public async Task<Result<string>> ExecuteAsync(string number, CancellationToken cancellationToken) =>
        OperationKey.IsManualNumber(number) && await ledger.DeleteAsync(number, cancellationToken)
            ? number
            : new Failure("Продажа не найдена среди добавленных вручную", FailureKind.NotFound);
}
