using Expim.Application.Analytics;
using Expim.Application.Catalog;
using Expim.Application.Inventory;
using Expim.Application.Sales;
using Expim.Infrastructure.Demo;
using Expim.Infrastructure.Reports;
using Expim.Infrastructure.Storage;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Expim.Infrastructure;

public static class InfrastructureServices
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string? connectionString) => services
        .AddDbContext<ExpimDbContext>(options => options.UseSqlite(connectionString))
        .AddScoped<IProductCatalog, ProductCatalog>()
        .AddScoped<IOperationLedger, OperationLedger>()
        .AddScoped<IReceiptLedger, ReceiptLedger>()
        .AddScoped<ISalesFigures, SalesFigures>()
        .AddScoped<IStockFigures, StockFigures>()
        .AddScoped<IOperationJournal, OperationJournal>()
        .AddSingleton<IReportReader, CsvReportReader>()
        .AddScoped<DemoDataSeeder>();

    public static async Task PrepareDatabaseAsync(this IServiceProvider services, string? demoDirectory)
    {
        await using var scope = services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<ExpimDbContext>().Database.MigrateAsync();
        if (demoDirectory is not null)
            await scope.ServiceProvider.GetRequiredService<DemoDataSeeder>().SeedAsync(demoDirectory, CancellationToken.None);
    }
}
