namespace Expim.Domain.Sales;

public enum OperationKind
{
    Sale,
    Return,
    Advertising,
    Storage,

    // Acquiring, logistics of refused orders, acceptance, fines
    OtherFee,
}

// Amounts are never negative, Kind gives them a sign. On a return Amount goes back to the buyer
// and Commission comes back to us; on every other kind Amount is the expense
public sealed class MarketplaceOperation
{
    public const int MaxQuantity = 100_000;

    private static readonly DateOnly EarliestDate = new(2015, 1, 1);

    private MarketplaceOperation() { }

    public long Id { get; private set; }
    public Marketplace Marketplace { get; private set; }
    public string ExternalId { get; private set; } = "";
    public ProductId ProductId { get; private set; }
    public OperationKind Kind { get; private set; }
    public DateOnly Date { get; private set; }
    public int Quantity { get; private set; }
    public Money Amount { get; private set; }
    public Money Commission { get; private set; }
    public Money Logistics { get; private set; }

    public OperationKey Key => new(Marketplace, ExternalId, ProductId, Kind);

    public static Result<MarketplaceOperation> Create(
        OperationKey key, DateOnly date, int quantity, Money amount, Money commission, Money logistics)
    {
        var movesGoods = key.Kind is OperationKind.Sale or OperationKind.Return;
        if (movesGoods && quantity is <= 0 or > MaxQuantity)
            return new Failure($"количество должно быть от 1 до {MaxQuantity}");
        if (!movesGoods && (commission != default || logistics != default))
            return new Failure("комиссия и логистика бывают только у продажи и возврата");

        return new MarketplaceOperation
        {
            Marketplace = key.Marketplace,
            ExternalId = key.ExternalId,
            ProductId = key.ProductId,
            Kind = key.Kind,
            Date = date,
            Quantity = movesGoods ? quantity : 0,
            Amount = amount,
            Commission = commission,
            Logistics = logistics,
        };
    }

    // One mistyped year would move the default period away from the real data.
    // Marketplaces report in local time, so their day may already be tomorrow in UTC
    public static bool IsPlausibleDate(DateOnly date, DateOnly todayUtc) =>
        date >= EarliestDate && date <= todayUtc.AddDays(1);

    // Marketplaces send adjusted amounts under the same number
    public bool CorrectFrom(MarketplaceOperation newer)
    {
        if (newer.Key != Key)
            throw new ArgumentException("A correction must have the key of the operation it corrects", nameof(newer));

        var current = (Date, Quantity, Amount, Commission, Logistics);
        var corrected = (newer.Date, newer.Quantity, newer.Amount, newer.Commission, newer.Logistics);
        if (current == corrected)
            return false;

        (Date, Quantity, Amount, Commission, Logistics) = corrected;
        return true;
    }
}
