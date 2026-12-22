using Expim.Domain.Catalog;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Expim.Infrastructure.Storage;

// Row ids and the link to the product exist only in the database, the domain reaches listings through Product
internal sealed class CatalogMapping :
    IEntityTypeConfiguration<Product>, IEntityTypeConfiguration<Listing>
{
    private const string RowId = "Id";
    private const string ProductKey = "ProductId";

    public void Configure(EntityTypeBuilder<Product> builder)
    {
        // EF Core turns autoincrement off by default for a key with a converter
        builder.Property(product => product.Id).ValueGeneratedOnAdd().UseAutoincrement();
        builder.HasIndex(product => product.Sku).IsUnique();
        builder.HasMany(product => product.Listings).WithOne().HasForeignKey(ProductKey).IsRequired();
    }

    public void Configure(EntityTypeBuilder<Listing> builder)
    {
        builder.ToTable("Listings");
        builder.Property<int>(RowId);
        builder.HasKey(RowId);
        builder.HasIndex(listing => new { listing.Marketplace, listing.ExternalSku }).IsUnique();
    }
}
