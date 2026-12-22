using Expim.Domain.Operations;

namespace Expim.Domain.Tests;

public sealed class MarketplaceOperationTests
{
    [Theory]
    [InlineData("", OperationKind.Sale, 1, 0)]
    [InlineData("A-1", OperationKind.Sale, 0, 0)]
    [InlineData("A-1", OperationKind.Return, 0, 0)]
    [InlineData("A-1", OperationKind.Sale, MarketplaceOperation.MaxQuantity + 1, 0)]
    [InlineData("A-1", OperationKind.Sale, 1, -1)]
    [InlineData("A-1", OperationKind.Advertising, 0, 100)]
    public void Operation_with_broken_data_is_rejected(string externalId, OperationKind kind, int quantity, long commission) =>
        Assert.True(Create(externalId, kind, quantity, commission).Failed);

    [Fact]
    public void Correction_reports_whether_anything_changed()
    {
        var saved = Create("A-1", OperationKind.Sale, 1, 100).Value;

        Assert.False(saved.CorrectFrom(Create("A-1", OperationKind.Sale, 1, 100).Value));
        Assert.True(saved.CorrectFrom(Create("A-1", OperationKind.Sale, 1, 120).Value));
        Assert.Equal(120, saved.CommissionKopecks);
    }

    [Theory]
    [InlineData("10.25", 1025L)]
    [InlineData("0", 0L)]
    [InlineData("10.255", null)]
    [InlineData("-1", null)]
    public void Money_accepts_only_whole_non_negative_kopecks(string rubles, long? kopecks)
    {
        var result = Money.FromRubles(decimal.Parse(rubles, System.Globalization.CultureInfo.InvariantCulture));

        Assert.Equal(kopecks, result.Failed ? null : result.Value);
    }

    private static Result<MarketplaceOperation> Create(string externalId, OperationKind kind, int quantity, long commission) =>
        MarketplaceOperation.Create(
            Marketplace.Ozon, new OperationKey(externalId, 1, kind), new DateOnly(2026, 12, 1), quantity, 1000, commission, 0);
}
