namespace Expim.Domain;

// Amounts are whole kopecks everywhere: SQLite stores decimal as text and cannot sum it exactly
public readonly record struct Money
{
    public const long MaxKopecks = 100_000_000_000;

    private Money(long kopecks) => Kopecks = kopecks;

    public long Kopecks { get; }

    public static Result<Money> FromKopecks(long kopecks) =>
        kopecks is < 0 or > MaxKopecks ? new Failure("сумма должна быть от нуля до миллиарда рублей") : new Money(kopecks);

    public static Result<Money> FromRubles(decimal rubles)
    {
        if (rubles is < 0 or > MaxKopecks / 100)
            return new Failure("сумма должна быть от нуля до миллиарда рублей");

        var kopecks = rubles * 100;
        return decimal.IsInteger(kopecks)
            ? new Money((long)kopecks)
            : new Failure("в сумме больше двух знаков после запятой");
    }
}
