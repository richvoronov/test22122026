namespace Expim.Domain.Inventory;

public enum StockMovementKind
{
    Sale,
    Return,
}

// SaleKey is shared by a sale and its return: that is how a return finds the units it brings back
public sealed record StockMovement(long OperationId, StockMovementKind Kind, DateOnly Date, int Quantity, string SaleKey);

public sealed record StockBatch(ReceiptId ReceiptId, DateOnly Date, int Quantity);

// Units an operation took from a batch; negative when a return puts them back
public sealed record CostAllocation(long OperationId, ReceiptId ReceiptId, int Quantity);

public static class FifoCosting
{
    // Units without a batch get no allocation, so their cost stays unknown instead of becoming zero
    public static IReadOnlyList<CostAllocation> Allocate(
        IEnumerable<StockBatch> batches, IEnumerable<StockMovement> movements)
    {
        var arriving = new Queue<StockBatch>(batches.OrderBy(batch => batch.Date).ThenBy(batch => batch.ReceiptId.Value));
        var onHand = new List<OpenBatch>();
        var soldFrom = new Dictionary<string, List<Portion>>();
        var allocations = new List<CostAllocation>();
        var oldestOpen = 0;

        var ordered = movements
            .OrderBy(movement => movement.Date).ThenBy(movement => movement.Kind).ThenBy(movement => movement.OperationId);
        foreach (var movement in ordered)
        {
            // Goods received in the morning can be sold the same day
            while (arriving.TryPeek(out var next) && next.Date <= movement.Date)
                onHand.Add(new OpenBatch(arriving.Dequeue()));

            if (movement.Kind == StockMovementKind.Sale)
                Take(movement);
            else
                PutBack(movement);
        }

        return allocations;

        void Take(StockMovement sale)
        {
            while (oldestOpen < onHand.Count && onHand[oldestOpen].Remaining == 0)
                oldestOpen++;

            var portions = new List<Portion>();
            var left = sale.Quantity;
            for (var index = oldestOpen; index < onHand.Count && left > 0; index++)
            {
                var taken = Math.Min(left, onHand[index].Remaining);
                if (taken == 0)
                    continue;

                onHand[index].Remaining -= taken;
                left -= taken;
                portions.Add(new Portion(index, taken));
                allocations.Add(new CostAllocation(sale.OperationId, onHand[index].Id, taken));
            }

            soldFrom[sale.SaleKey] = portions;
        }

        // The return goes back to the batches of its own sale, last taken first, at the price it was sold from
        void PutBack(StockMovement returned)
        {
            if (!soldFrom.TryGetValue(returned.SaleKey, out var portions))
                return;

            var left = returned.Quantity;
            for (var position = portions.Count - 1; position >= 0 && left > 0; position--)
            {
                var portion = portions[position];
                var restored = Math.Min(left, portion.Quantity);
                if (restored == 0)
                    continue;

                portion.Quantity -= restored;
                left -= restored;
                onHand[portion.BatchIndex].Remaining += restored;
                oldestOpen = Math.Min(oldestOpen, portion.BatchIndex);
                allocations.Add(new CostAllocation(returned.OperationId, onHand[portion.BatchIndex].Id, -restored));
            }
        }
    }

    private sealed class OpenBatch(StockBatch batch)
    {
        public ReceiptId Id { get; } = batch.ReceiptId;
        public int Remaining { get; set; } = batch.Quantity;
    }

    private sealed class Portion(int batchIndex, int quantity)
    {
        public int BatchIndex { get; } = batchIndex;
        public int Quantity { get; set; } = quantity;
    }
}
