using Expim.Domain.Sales;

namespace Expim.Domain.Analytics;

// Plain kopecks, not Money: sums go below zero and above the limit of a single amount
public sealed record ProfitAndLoss
{
    public static readonly ProfitAndLoss Empty = new();

    public int SoldUnits { get; private init; }
    public int ReturnedUnits { get; private init; }
    public long Revenue { get; private init; }
    public long Commission { get; private init; }
    public long Logistics { get; private init; }
    public long Advertising { get; private init; }
    public long Storage { get; private init; }
    public long OtherFees { get; private init; }
    public long CostOfGoods { get; private init; }

    public long UncostedRevenue { get; private init; }

    public long UncostedContribution { get; private init; }

    public bool IsCostKnown { get; private init; } = true;

    // Before taxes and company overheads; operations without a cost are left out, not counted as free
    public long Profit => Payout - UncostedContribution - CostOfGoods;

    public decimal? Margin => Ratio(Profit, Revenue - UncostedRevenue);
    public decimal? ReturnRate => Ratio(ReturnedUnits, SoldUnits);
    public decimal? AdvertisingShare => Ratio(Advertising, Revenue);

    // What the marketplace should pay out; a person reconciles it with the payout in the seller account
    public long Payout => Revenue - Commission - Logistics - Advertising - Storage - OtherFees;

    public static ProfitAndLoss From(OperationTotals totals, bool isCostKnown)
    {
        var entry = totals.Kind switch
        {
            OperationKind.Sale => new ProfitAndLoss
            {
                SoldUnits = totals.Quantity,
                Revenue = totals.Amount,
                Commission = totals.Commission,
                Logistics = totals.Logistics,
                CostOfGoods = totals.Cost,
            },
            OperationKind.Return => new ProfitAndLoss
            {
                ReturnedUnits = totals.Quantity,
                Revenue = -totals.Amount,
                Commission = -totals.Commission,
                Logistics = totals.Logistics,
                CostOfGoods = totals.Cost,
            },
            OperationKind.Advertising => new ProfitAndLoss { Advertising = totals.Amount },
            OperationKind.Storage => new ProfitAndLoss { Storage = totals.Amount },
            OperationKind.OtherFee => new ProfitAndLoss { OtherFees = totals.Amount },
            _ => throw new ArgumentOutOfRangeException(nameof(totals), totals.Kind, "Unknown operation kind"),
        };

        return isCostKnown
            ? entry
            : entry with
            {
                CostOfGoods = 0,
                IsCostKnown = false,
                UncostedRevenue = entry.Revenue,
                UncostedContribution = entry.Payout,
            };
    }

    public static ProfitAndLoss operator +(ProfitAndLoss left, ProfitAndLoss right) => new()
    {
        SoldUnits = left.SoldUnits + right.SoldUnits,
        ReturnedUnits = left.ReturnedUnits + right.ReturnedUnits,
        Revenue = left.Revenue + right.Revenue,
        Commission = left.Commission + right.Commission,
        Logistics = left.Logistics + right.Logistics,
        Advertising = left.Advertising + right.Advertising,
        Storage = left.Storage + right.Storage,
        OtherFees = left.OtherFees + right.OtherFees,
        CostOfGoods = left.CostOfGoods + right.CostOfGoods,
        UncostedRevenue = left.UncostedRevenue + right.UncostedRevenue,
        UncostedContribution = left.UncostedContribution + right.UncostedContribution,
        IsCostKnown = left.IsCostKnown && right.IsCostKnown,
    };

    public static ProfitAndLoss Add(ProfitAndLoss left, ProfitAndLoss right) => left + right;

    private static decimal? Ratio(long part, long whole) => whole > 0 ? (decimal)part / whole : null;
}

public sealed record OperationTotals(
    ProductId ProductId, Marketplace Marketplace, DateOnly Date, OperationKind Kind,
    int Quantity, long Amount, long Commission, long Logistics, long Cost, int CostedUnits)
{
    public CostGap Gap => Kind switch
    {
        OperationKind.Sale => new CostGap(Quantity - CostedUnits, 0),
        OperationKind.Return => new CostGap(0, Quantity - CostedUnits),
        _ => default,
    };
}
