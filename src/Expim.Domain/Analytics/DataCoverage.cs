namespace Expim.Domain.Analytics;

// First and last day with data; shared bounds are the days every marketplace has operations for
public sealed class DataCoverage
{
    private readonly (DateOnly From, DateOnly To)? _shared;

    private DataCoverage(DateOnly from, DateOnly to, (DateOnly From, DateOnly To)? shared)
    {
        From = from;
        To = to;
        _shared = shared;
    }

    public DateOnly From { get; }
    public DateOnly To { get; }

    public static DataCoverage? Of(
        IReadOnlyCollection<(DateOnly From, DateOnly To)> byMarketplace, (DateOnly From, DateOnly To)? receipts = null)
    {
        List<(DateOnly From, DateOnly To)> all = [.. byMarketplace];
        if (receipts is { } purchased)
            all.Add(purchased);
        if (all.Count == 0)
            return null;

        return new DataCoverage(
            all.Min(item => item.From), all.Max(item => item.To),
            byMarketplace.Count > 0 ? (byMarketplace.Max(item => item.From), byMarketplace.Min(item => item.To)) : null);
    }

    // Days that miss a marketplace, in either period, would show fake growth or decline
    public Period? ComparableWith(Period period) =>
        _shared is { } shared && period.Previous() is { } previous && previous.From >= shared.From && period.To <= shared.To
            ? previous
            : null;
}
