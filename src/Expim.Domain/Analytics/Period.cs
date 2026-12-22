namespace Expim.Domain.Analytics;

public readonly record struct Period
{
    public const int MaxDays = 366;

    private Period(DateOnly from, DateOnly to)
    {
        From = from;
        To = to;
    }

    public DateOnly From { get; }
    public DateOnly To { get; }
    public int Days => To.DayNumber - From.DayNumber + 1;

    public static Result<Period> Create(DateOnly from, DateOnly to)
    {
        if (from > to)
            return new Failure("Начало периода позже конца");
        if (to.DayNumber - from.DayNumber >= MaxDays)
            return new Failure($"Период не может быть длиннее {MaxDays} дней");
        return new Period(from, to);
    }

    public Period? Previous() =>
        From.DayNumber >= Days ? new Period(From.AddDays(-Days), From.AddDays(-1)) : null;

    public IEnumerable<DateOnly> EachDay()
    {
        for (var day = 0; day < Days; day++)
            yield return From.AddDays(day);
    }
}
