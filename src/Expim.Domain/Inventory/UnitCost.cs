namespace Expim.Domain.Inventory;

// Never zero: a free product would look like the most profitable one
public sealed record UnitCost
{
    private UnitCost(long kopecks) => Kopecks = kopecks;

    public long Kopecks { get; }

    public static Result<UnitCost> FromKopecks(long kopecks) =>
        kopecks is <= 0 or > Money.MaxKopecks
            ? new Failure("Цена закупки должна быть больше нуля и не больше миллиарда рублей")
            : new UnitCost(kopecks);
}
