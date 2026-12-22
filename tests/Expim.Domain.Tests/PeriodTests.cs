using Expim.Domain.Analytics;

namespace Expim.Domain.Tests;

public sealed class PeriodTests
{
    [Fact]
    public void Previous_period_has_the_same_length_and_touches_this_one()
    {
        var period = Period.Create(new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 7)).Value;

        Assert.Equal(7, period.Days);
        Assert.Equal(Period.Create(new DateOnly(2026, 11, 24), new DateOnly(2026, 11, 30)).Value, period.Previous());
    }

    [Theory]
    [InlineData("2026-12-02", "2026-12-01")]
    [InlineData("2025-01-01", "2026-12-01")]
    public void Period_that_is_reversed_or_too_long_is_rejected(string from, string to) =>
        Assert.True(Period.Create(Date(from), Date(to)).Failed);

    private static DateOnly Date(string value) => DateOnly.Parse(value, System.Globalization.CultureInfo.InvariantCulture);
}
