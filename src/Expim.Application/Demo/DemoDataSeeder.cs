using System.Text.Json;
using System.Text.Json.Serialization;
using Expim.Application.Importing;
using Expim.Application.Storage;
using Expim.Domain.Catalog;
using Expim.Domain.Operations;
using Microsoft.EntityFrameworkCore;

namespace Expim.Application.Demo;

// Demo sales go through the regular import, so the seed also proves the import works
public sealed class DemoDataSeeder(ExpimDbContext db, ImportReportUseCase importReport)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase) },
    };

    public async Task SeedAsync(string directory, CancellationToken cancellationToken)
    {
        if (await db.Products.AnyAsync(cancellationToken))
            return;

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        await using (var catalog = File.OpenRead(Path.Combine(directory, "catalog.json")))
        {
            var products = await JsonSerializer.DeserializeAsync<List<Product>>(catalog, JsonOptions, cancellationToken);
            db.Products.AddRange(products!);
            await db.SaveChangesAsync(cancellationToken);
        }

        await ImportAsync(Marketplace.Ozon, "ozon.csv");
        await ImportAsync(Marketplace.Wildberries, "wildberries.csv");
        await transaction.CommitAsync(cancellationToken);

        async Task ImportAsync(Marketplace marketplace, string fileName)
        {
            await using var file = File.OpenRead(Path.Combine(directory, fileName));
            var result = await importReport.ExecuteAsync(marketplace, fileName, file, cancellationToken);
            if (result.Failed || result.Value.Errors.Count > 0)
                throw new InvalidOperationException($"Демо-файл {fileName} не загрузился: {(result.Failed ? result.Failure.Message : result.Value.Errors[0].Message)}");
        }
    }
}
