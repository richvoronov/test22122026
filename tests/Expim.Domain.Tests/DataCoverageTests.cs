using Expim.Domain.Analytics;

namespace Expim.Domain.Tests;

public sealed class DataCoverageTests
{
    [Fact]
    public void Comparison_needs_both_periods_covered_by_every_marketplace()
    {
        var coverage = DataCoverage.Of([(Day(1), Day(20)), (Day(5), Day(18))])!;

        Assert.Equal((Day(1), Day(20)), (coverage.From, coverage.To));
        Assert.Equal(Days(5, 11), coverage.ComparableWith(Days(12, 18)));
        Assert.Null(coverage.ComparableWith(Days(11, 17)));
        Assert.Null(coverage.ComparableWith(Days(13, 19)));
    }

    private static DateOnly Day(int day) => new(2026, 12, day);

    private static Period Days(int from, int to) => Period.Create(Day(from), Day(to)).Value;
}
