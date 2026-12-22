using Expim.Domain.Catalog;
using Expim.Domain.Operations;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Expim.Application.Storage;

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

public sealed class ImportRecord
{
    public int Id { get; init; }
    public required DateTime ImportedAtUtc { get; init; }
    public required Marketplace Marketplace { get; init; }
    public required string FileName { get; init; }
    public required int Added { get; init; }
    public required int Updated { get; init; }
    public required int Unchanged { get; init; }
    public required int Rejected { get; init; }
}
