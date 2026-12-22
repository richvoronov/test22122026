using Expim.Domain;
using Expim.Domain.Catalog;
using Expim.Domain.Sales;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Expim.Infrastructure.Storage;

public sealed class ExpimDbContext(DbContextOptions<ExpimDbContext> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Listing> Listings => Set<Listing>();
    public DbSet<ProductCost> ProductCosts => Set<ProductCost>();
    public DbSet<MarketplaceOperation> Operations => Set<MarketplaceOperation>();
    public DbSet<ImportRecord> Imports => Set<ImportRecord>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<Marketplace>().HaveConversion<string>();
        configurationBuilder.Properties<OperationKind>().HaveConversion<string>();
        configurationBuilder.Properties<DateTime>().HaveConversion<UtcConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>().HasIndex(product => product.Sku).IsUnique();
        modelBuilder.Entity<Listing>()
            .HasIndex(listing => new { listing.Marketplace, listing.ExternalSku }).IsUnique();
        modelBuilder.Entity<ProductCost>()
            .HasIndex(cost => new { cost.ProductId, cost.EffectiveFrom }).IsUnique();

        modelBuilder.Entity<MarketplaceOperation>(operation =>
        {
            operation.Ignore(item => item.Key);
            operation.HasOne<Product>().WithMany().HasForeignKey(item => item.ProductId).OnDelete(DeleteBehavior.Restrict);
            operation.HasIndex(item => new { item.Marketplace, item.ExternalId, item.ProductId, item.Kind }).IsUnique();
            operation.HasIndex(item => item.Date);
        });
    }

    // SQLite drops DateTime.Kind, and JSON without "Z" reads as local time in the browser
    private sealed class UtcConverter() : ValueConverter<DateTime, DateTime>(
        value => value, value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
}
