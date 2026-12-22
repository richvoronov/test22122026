using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Sales;

namespace Expim.Application.Sales;

public sealed record NewSale(
    Guid RequestId, Marketplace Marketplace, ProductId ProductId, DateOnly Date, int Quantity,
    long UnitPrice, long Commission, long Logistics, long Advertising);

// MissingUnits were sold but never received, so their cost and the product's profit are unknown
public sealed record AddedSale(string Number, int MissingUnits);

public sealed class AddSaleUseCase(IProductCatalog catalog, IOperationLedger ledger, TimeProvider clock)
{
    public async Task<Result<AddedSale>> ExecuteAsync(NewSale sale, CancellationToken cancellationToken)
    {
        if (!await catalog.ContainsAsync(sale.ProductId, cancellationToken))
            return new Failure("Товар не найден", FailureKind.NotFound);
        if (!MarketplaceOperation.IsPlausibleDate(sale.Date, DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime)))
            return new Failure("Дата продажи — в будущем или слишком давно");
        if (sale.UnitPrice is <= 0 or > Money.MaxKopecks)
            return new Failure("Цена должна быть больше нуля и не больше миллиарда рублей");
        if (sale.Quantity is < 1 or > MarketplaceOperation.MaxQuantity)
            return new Failure($"Количество должно быть от 1 до {MarketplaceOperation.MaxQuantity}");

        var number = OperationKey.ManualNumber(sale.RequestId);
        var operations = new List<MarketplaceOperation>();
        List<(OperationKind Kind, long Amount, long Commission, long Logistics)> parts =
            [(OperationKind.Sale, sale.UnitPrice * sale.Quantity, sale.Commission, sale.Logistics)];
        if (sale.Advertising != 0)
            parts.Add((OperationKind.Advertising, sale.Advertising, 0, 0));

        foreach (var part in parts)
        {
            var amount = Money.FromKopecks(part.Amount);
            var commission = Money.FromKopecks(part.Commission);
            var logistics = Money.FromKopecks(part.Logistics);
            if (amount.Failed || commission.Failed || logistics.Failed)
                return new Failure("Суммы должны быть от нуля до миллиарда рублей");

            var key = OperationKey.Create(sale.Marketplace, number, sale.ProductId, part.Kind).Value;
            var operation = MarketplaceOperation.Create(
                key, sale.Date, sale.Quantity, amount.Value, commission.Value, logistics.Value);
            if (operation.Failed)
                return operation.Failure;
            operations.Add(operation.Value);
        }

        // False means the same request has already been stored: answer as the first time
        _ = await ledger.TryAddAsync(operations, cancellationToken);
        return new AddedSale(number, await ledger.ReadMissingUnitsAsync(operations[0].Key, cancellationToken));
    }
}
