using Expim.Domain;
using Expim.Domain.Catalog;
using Expim.Domain.Inventory;
using Expim.Domain.Sales;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Expim.Infrastructure.Storage;

public sealed class ExpimDbContext(DbContextOptions<ExpimDbContext> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<MarketplaceOperation> Operations => Set<MarketplaceOperation>();
    public DbSet<Receipt> Receipts => Set<Receipt>();
    public DbSet<CostAllocation> CostAllocations => Set<CostAllocation>();
    public DbSet<ImportRecord> Imports => Set<ImportRecord>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<Marketplace>().HaveConversion<string>();
        configurationBuilder.Properties<OperationKind>().HaveConversion<string>();
        configurationBuilder.Properties<ProductId>().HaveConversion<ProductIdConverter>();
        configurationBuilder.Properties<ReceiptId>().HaveConversion<ReceiptIdConverter>();
        configurationBuilder.Properties<DateTime>().HaveConversion<UtcConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ExpimDbContext).Assembly);

    private sealed class ProductIdConverter() : ValueConverter<ProductId, int>(id => id.Value, value => new ProductId(value));

    private sealed class ReceiptIdConverter() : ValueConverter<ReceiptId, int>(id => id.Value, value => new ReceiptId(value));

    // SQLite drops DateTime.Kind, and JSON without "Z" reads as local time in the browser
    private sealed class UtcConverter() : ValueConverter<DateTime, DateTime>(
        value => value, value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
}
