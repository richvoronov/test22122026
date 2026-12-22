using Expim.Domain;
using Expim.Domain.Catalog;
using Expim.Domain.Sales;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Expim.Infrastructure.Storage;

internal sealed class SalesMapping : IEntityTypeConfiguration<MarketplaceOperation>
{
    public void Configure(EntityTypeBuilder<MarketplaceOperation> builder)
    {
        builder.Ignore(operation => operation.Key);
        builder.HasOne<Product>().WithMany().HasForeignKey(operation => operation.ProductId).OnDelete(DeleteBehavior.Restrict);
        builder.HasIndex(operation => new { operation.Marketplace, operation.ExternalId, operation.ProductId, operation.Kind }).IsUnique();
        builder.HasIndex(operation => operation.Date);

        // Complex properties, unlike value converters, let SQL sum the kopecks
        builder.ComplexProperty(operation => operation.Amount, amount => InColumn(amount, "AmountKopecks"));
        builder.ComplexProperty(operation => operation.Commission, commission => InColumn(commission, "CommissionKopecks"));
        builder.ComplexProperty(operation => operation.Logistics, logistics => InColumn(logistics, "LogisticsKopecks"));
    }

    private static void InColumn(ComplexPropertyBuilder<Money> money, string column) =>
        money.Property(item => item.Kopecks).HasColumnName(column);
}
