namespace Expim.Domain.Sales;

// One shipment holds several products, and a sale shares its number with the return
public sealed record OperationKey
{
    private const string ManualPrefix = "Р-";

    internal OperationKey(Marketplace marketplace, string externalId, ProductId productId, OperationKind kind)
    {
        Marketplace = marketplace;
        ExternalId = externalId;
        ProductId = productId;
        Kind = kind;
    }

    public Marketplace Marketplace { get; }
    public string ExternalId { get; }
    public ProductId ProductId { get; }
    public OperationKind Kind { get; }

    public static string ManualNumber(Guid requestId) => $"{ManualPrefix}{requestId.ToString("N")[..12]}";

    public static bool IsManualNumber(string number) => number.StartsWith(ManualPrefix, StringComparison.Ordinal);

    public static Result<OperationKey> Create(
        Marketplace marketplace, string externalId, ProductId productId, OperationKind kind) =>
        string.IsNullOrWhiteSpace(externalId)
            ? new Failure("не указан номер операции")
            : new OperationKey(marketplace, externalId, productId, kind);
}
