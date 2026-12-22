namespace Expim.Domain.Sales;

public sealed class ImportRecord
{
    public int Id { get; init; }
    public required DateTime ImportedAtUtc { get; init; }
    public required Marketplace Marketplace { get; init; }
    public required string FileName { get; init; }
    public required int Added { get; init; }
    public required int Updated { get; init; }
    public required int Unchanged { get; init; }
    public required int Rejected { get; init; }
}
