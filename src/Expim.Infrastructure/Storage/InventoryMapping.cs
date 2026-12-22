using Expim.Domain;
using Expim.Domain.Catalog;
using Expim.Domain.Inventory;
using Expim.Domain.Sales;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Expim.Infrastructure.Storage;

internal sealed class InventoryMapping : IEntityTypeConfiguration<Receipt>, IEntityTypeConfiguration<CostAllocation>
{
    public void Configure(EntityTypeBuilder<Receipt> builder)
    {
        builder.Property(receipt => receipt.Id).ValueGeneratedOnAdd().UseAutoincrement();
        builder.HasOne<Product>().WithMany().HasForeignKey(receipt => receipt.ProductId).OnDelete(DeleteBehavior.Restrict);
        builder.HasIndex(receipt => receipt.RequestId).IsUnique();
        builder.HasIndex(receipt => new { receipt.ProductId, receipt.Date });
        builder.Property(receipt => receipt.UnitCost)
            .HasColumnName("UnitCostKopecks")
            .HasConversion(cost => cost.Kopecks, kopecks => UnitCost.FromKopecks(kopecks).Value);
    }

    // Derived data: rebuilt from receipts and operations on every change
    public void Configure(EntityTypeBuilder<CostAllocation> builder)
    {
        builder.HasKey(allocation => new { allocation.OperationId, allocation.ReceiptId });
        builder.HasOne<MarketplaceOperation>().WithMany().HasForeignKey(allocation => allocation.OperationId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Receipt>().WithMany().HasForeignKey(allocation => allocation.ReceiptId).OnDelete(DeleteBehavior.Restrict);
    }
}
