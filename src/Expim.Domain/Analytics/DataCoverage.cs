namespace Expim.Domain.Analytics;

// First and last day with operations on every marketplace that has any
public sealed class DataCoverage
{
    private readonly DateOnly _sharedFrom;
    private readonly DateOnly _sharedTo;

    private DataCoverage(IReadOnlyCollection<(DateOnly From, DateOnly To)> byMarketplace)
    {
        From = byMarketplace.Min(item => item.From);
        To = byMarketplace.Max(item => item.To);
        _sharedFrom = byMarketplace.Max(item => item.From);
        _sharedTo = byMarketplace.Min(item => item.To);
    }

    public DateOnly From { get; }
    public DateOnly To { get; }

    public static DataCoverage? Of(IReadOnlyCollection<(DateOnly From, DateOnly To)> byMarketplace) =>
        byMarketplace.Count > 0 ? new DataCoverage(byMarketplace) : null;

    // Days that miss a marketplace, in either period, would show fake growth or decline
    public Period? ComparableWith(Period period) =>
        period.Previous() is { } previous && previous.From >= _sharedFrom && period.To <= _sharedTo ? previous : null;
}
