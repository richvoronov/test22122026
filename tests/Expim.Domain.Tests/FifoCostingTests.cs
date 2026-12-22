using Expim.Domain.Inventory;

namespace Expim.Domain.Tests;

public sealed class FifoCostingTests
{
    [Fact]
    public void Sale_takes_the_oldest_units_first()
    {
        // Product A of the assignment: one unit for 800, three for 1000; Ozon sells two, then Wildberries one
        var allocations = FifoCosting.Allocate(
            [Batch(1, day: 1, quantity: 1), Batch(2, day: 3, quantity: 3)],
            [Sale(10, day: 5, quantity: 2), Sale(11, day: 6, quantity: 1)]);

        Assert.Equal([Taken(10, 1, 1), Taken(10, 2, 1), Taken(11, 2, 1)], allocations);
    }

    [Fact]
    public void Goods_received_later_do_not_cover_an_earlier_sale() =>
        Assert.Empty(FifoCosting.Allocate([Batch(1, day: 6, quantity: 5)], [Sale(10, day: 5, quantity: 1)]));

    [Fact]
    public void Goods_received_on_the_day_of_the_sale_can_be_sold() =>
        Assert.Equal([Taken(10, 1, 1)], FifoCosting.Allocate([Batch(1, day: 5, quantity: 5)], [Sale(10, day: 5, quantity: 1)]));

    [Fact]
    public void Units_above_the_stock_stay_without_a_batch() =>
        Assert.Equal([Taken(10, 1, 2)], FifoCosting.Allocate([Batch(1, day: 1, quantity: 2)], [Sale(10, day: 5, quantity: 3)]));

    [Fact]
    public void Return_restores_the_batch_it_was_sold_from()
    {
        var allocations = FifoCosting.Allocate(
            [Batch(1, day: 1, quantity: 1), Batch(2, day: 3, quantity: 3)],
            [Sale(10, day: 5, quantity: 1, key: "a"), Sale(11, day: 6, quantity: 1, key: "b"), Return(12, day: 7, quantity: 1, key: "a"), Sale(13, day: 8, quantity: 1, key: "c")]);

        Assert.Equal([Taken(10, 1, 1), Taken(11, 2, 1), Taken(12, 1, -1), Taken(13, 1, 1)], allocations);
    }

    [Fact]
    public void Partial_return_brings_back_the_last_taken_units_first() =>
        Assert.Equal(
            Taken(11, 2, -1),
            FifoCosting.Allocate(
                [Batch(1, day: 1, quantity: 1), Batch(2, day: 3, quantity: 3)],
                [Sale(10, day: 5, quantity: 2, key: "a"), Return(11, day: 6, quantity: 1, key: "a")])[^1]);

    [Fact]
    public void Return_without_its_sale_changes_nothing() =>
        Assert.Empty(FifoCosting.Allocate([Batch(1, day: 1, quantity: 1)], [Return(10, day: 5, quantity: 1, key: "unknown")]));

    [Fact]
    public void Order_of_the_input_does_not_matter()
    {
        StockBatch[] batches = [Batch(1, day: 1, quantity: 1), Batch(2, day: 3, quantity: 3)];
        StockMovement[] movements = [Sale(10, day: 5, quantity: 2, key: "a"), Return(11, day: 6, quantity: 1, key: "a"), Sale(12, day: 6, quantity: 1, key: "b")];

        Assert.Equal(FifoCosting.Allocate(batches, movements), FifoCosting.Allocate(batches.Reverse(), movements.Reverse()));
    }

    [Fact]
    public void Random_history_never_sells_more_than_was_received()
    {
        for (var seed = 1; seed <= 200; seed++)
        {
            var random = new Random(seed);
            var batches = Enumerable.Range(1, 6).Select(id => Batch(id, random.Next(1, 28), random.Next(1, 10))).ToList();
            var sales = Enumerable.Range(100, 15).Select(id => Sale(id, random.Next(1, 28), random.Next(1, 6), key: $"{id}")).ToList();
            var returns = sales.Where(_ => random.Next(3) == 0)
                .Select(sale => Return(sale.OperationId + 100, random.Next(sale.Date.Day, 29), random.Next(1, sale.Quantity + 1), sale.SaleKey));
            List<StockMovement> movements = [.. sales, .. returns];

            var allocations = FifoCosting.Allocate(batches, movements);

            Assert.All(batches, batch => Assert.InRange(
                allocations.Where(item => item.ReceiptId == batch.ReceiptId).Sum(item => item.Quantity), 0, batch.Quantity));
            Assert.All(movements, movement => Assert.InRange(
                Math.Abs(allocations.Where(item => item.OperationId == movement.OperationId).Sum(item => item.Quantity)), 0, movement.Quantity));
            Assert.All(movements.Where(item => item.Kind == StockMovementKind.Sale), sale => Assert.All(
                allocations.Where(item => item.OperationId == sale.OperationId),
                item => Assert.True(batches.Single(batch => batch.ReceiptId == item.ReceiptId).Date <= sale.Date)));
        }
    }

    private static StockBatch Batch(int id, int day, int quantity) => new(new ReceiptId(id), Day(day), quantity);

    private static StockMovement Sale(long id, int day, int quantity, string? key = null) =>
        new(id, StockMovementKind.Sale, Day(day), quantity, key ?? $"{id}");

    private static StockMovement Return(long id, int day, int quantity, string key) =>
        new(id, StockMovementKind.Return, Day(day), quantity, key);

    private static CostAllocation Taken(long operation, int receipt, int quantity) => new(operation, new ReceiptId(receipt), quantity);

    private static DateOnly Day(int day) => new(2026, 12, day);
}
