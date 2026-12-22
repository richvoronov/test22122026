namespace Expim.Domain;

// Amounts are whole kopecks everywhere: SQLite stores decimal as text and cannot sum it exactly
public static class Money
{
    public const long MaxKopecks = 100_000_000_000;

    public static Result<long> FromRubles(decimal rubles)
    {
        if (rubles is < 0 or > MaxKopecks / 100)
            return new Failure("сумма должна быть от нуля до миллиарда рублей");

        var kopecks = rubles * 100;
        return decimal.IsInteger(kopecks)
            ? (long)kopecks
            : new Failure("в сумме больше двух знаков после запятой");
    }
}
