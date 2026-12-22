using Expim.Domain.Inventory;

namespace Expim.Domain.Tests;

public sealed class ReceiptTests
{
    private static readonly DateOnly Today = new(2026, 12, 22);

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(Money.MaxKopecks + 1)]
    public void Price_outside_the_allowed_range_is_rejected(long kopecks) => Assert.True(UnitCost.FromKopecks(kopecks).Failed);

    [Theory]
    [InlineData(0, "2026-12-01")]
    [InlineData(Receipt.MaxQuantity + 1, "2026-12-01")]
    [InlineData(1, "2062-12-01")]
    [InlineData(1, "0206-12-01")]
    public void Receipt_with_a_wrong_quantity_or_date_is_rejected(int quantity, string date) => Assert.True(Create(quantity, date).Failed);

    [Fact]
    public void Receipt_keeps_its_price() => Assert.Equal(800_00, Create(1, "2026-12-01").Value.UnitCost.Kopecks);

    private static Result<Receipt> Create(int quantity, string date) => Receipt.Create(
        Guid.NewGuid(), new ProductId(1), DateOnly.Parse(date, System.Globalization.CultureInfo.InvariantCulture), quantity,
        UnitCost.FromKopecks(800_00).Value, Today);
}
