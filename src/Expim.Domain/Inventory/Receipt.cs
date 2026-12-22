namespace Expim.Domain.Inventory;

// One purchase is one batch: its units keep the price they were bought at
public sealed class Receipt
{
    public const int MaxQuantity = 1_000_000;

    private static readonly DateOnly EarliestDate = new(2015, 1, 1);

    private Receipt(Guid requestId, ProductId productId, DateOnly date, int quantity, UnitCost unitCost)
    {
        RequestId = requestId;
        ProductId = productId;
        Date = date;
        Quantity = quantity;
        UnitCost = unitCost;
    }

    public ReceiptId Id { get; private set; }

    // Set by the client, so a repeated request does not create a second receipt
    public Guid RequestId { get; private set; }
    public ProductId ProductId { get; private set; }
    public DateOnly Date { get; private set; }
    public int Quantity { get; private set; }
    public UnitCost UnitCost { get; private set; }

    public static Result<Receipt> Create(
        Guid requestId, ProductId productId, DateOnly date, int quantity, UnitCost unitCost, DateOnly today)
    {
        if (quantity is < 1 or > MaxQuantity)
            return new Failure($"Количество должно быть от 1 до {MaxQuantity}");
        if (date < EarliestDate || date > today.AddDays(1))
            return new Failure("Дата поступления — в будущем или слишком давно");
        return new Receipt(requestId, productId, date, quantity, unitCost);
    }
}

public readonly record struct ReceiptId(int Value);
