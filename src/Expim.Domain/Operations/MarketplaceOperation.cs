namespace Expim.Domain.Operations;

public enum Marketplace
{
    Ozon,
    Wildberries,
}

public enum OperationKind
{
    Sale,
    Return,
    Advertising,
    Storage,
}

// Amounts are never negative, Kind gives them a sign. On a return Amount goes back to the buyer
// and Commission comes back to us; on advertising and storage Amount is the expense
public sealed class MarketplaceOperation
{
    public const int MaxQuantity = 100_000;

    private MarketplaceOperation() { }

    public long Id { get; private set; }
    public Marketplace Marketplace { get; private set; }
    public string ExternalId { get; private set; } = "";
    public int ProductId { get; private set; }
    public OperationKind Kind { get; private set; }
    public DateOnly Date { get; private set; }
    public int Quantity { get; private set; }
    public long AmountKopecks { get; private set; }
    public long CommissionKopecks { get; private set; }
    public long LogisticsKopecks { get; private set; }

    // One shipment holds several products, and a sale shares its number with the return
    public OperationKey Key => new(ExternalId, ProductId, Kind);

    public static Result<MarketplaceOperation> Create(
        Marketplace marketplace, OperationKey key, DateOnly date, int quantity,
        long amountKopecks, long commissionKopecks, long logisticsKopecks)
    {
        if (string.IsNullOrWhiteSpace(key.ExternalId))
            return new Failure("не указан номер операции");
        if (amountKopecks < 0 || commissionKopecks < 0 || logisticsKopecks < 0)
            return new Failure("суммы не могут быть отрицательными");

        var movesGoods = key.Kind is OperationKind.Sale or OperationKind.Return;
        if (movesGoods && quantity is <= 0 or > MaxQuantity)
            return new Failure($"количество должно быть от 1 до {MaxQuantity}");
        if (!movesGoods && (commissionKopecks != 0 || logisticsKopecks != 0))
            return new Failure("у рекламы и хранения не бывает комиссии и логистики");

        return new MarketplaceOperation
        {
            Marketplace = marketplace,
            ExternalId = key.ExternalId,
            ProductId = key.ProductId,
            Kind = key.Kind,
            Date = date,
            Quantity = movesGoods ? quantity : 0,
            AmountKopecks = amountKopecks,
            CommissionKopecks = commissionKopecks,
            LogisticsKopecks = logisticsKopecks,
        };
    }

    // Marketplaces send adjusted amounts under the same number
    public bool CorrectFrom(MarketplaceOperation newer)
    {
        var current = (Date, Quantity, AmountKopecks, CommissionKopecks, LogisticsKopecks);
        var corrected = (newer.Date, newer.Quantity, newer.AmountKopecks, newer.CommissionKopecks, newer.LogisticsKopecks);
        if (current == corrected)
            return false;

        (Date, Quantity, AmountKopecks, CommissionKopecks, LogisticsKopecks) = corrected;
        return true;
    }
}

public readonly record struct OperationKey(string ExternalId, int ProductId, OperationKind Kind);
