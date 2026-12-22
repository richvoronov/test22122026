using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Expim.Domain;
using Expim.Domain.Catalog;
using Expim.Infrastructure.Storage;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.Extensions.DependencyInjection;

namespace Expim.Web.Tests;

// The real application on its own SQLite file with a two-product catalog
public sealed class TestApp : WebApplicationFactory<Program>
{
    public const string OzonHeader = "Номер отправления;Дата начисления;Артикул;Тип начисления;Количество;Сумма;Комиссия;Логистика";
    public const string WildberriesHeader = "srid,rr_dt,nm_id,doc_type_name,quantity,retail_amount,commission_rub,delivery_rub";

    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase) },
    };

    private readonly string _databasePath = Path.Combine(Path.GetTempPath(), $"expim-{Guid.NewGuid():N}.db");

    public static CancellationToken Token => TestContext.Current.CancellationToken;

    public static async Task<TestApp> StartAsync()
    {
        var app = new TestApp();
        await app.QueryAsync(async db =>
        {
            db.Products.AddRange(NewProduct("KTC-001", "111"), NewProduct("PET-002", "222"));
            return await db.SaveChangesAsync(Token);
        });
        await app.ReceiveAsync(1, "2026-01-01", 100_000, 300_00);
        return app;
    }

    public async Task<HttpResponseMessage> PostAsync(string path, object body) =>
        await CreateClient().PostAsJsonAsync(path, body, Token);

    public async Task ReceiveAsync(int productId, string date, int quantity, long unitCost) =>
        Assert.Equal(HttpStatusCode.NoContent, (await PostAsync("/api/receipts", new { requestId = Guid.NewGuid(), productId, date, quantity, unitCost })).StatusCode);

    public Task<HttpResponseMessage> ImportAsync(string marketplace, params string[] lines) =>
        ImportAsync(marketplace, Encoding.UTF8.GetBytes(string.Join('\n', lines)));

    public async Task<HttpResponseMessage> ImportAsync(string marketplace, byte[] content)
    {
        using var file = new ByteArrayContent(content);
        file.Headers.ContentType = new MediaTypeHeaderValue("text/csv");
        using var form = new MultipartFormDataContent { { file, "file", "report.csv" } };
        return await CreateClient().PostAsync(new Uri($"/api/imports/{marketplace}", UriKind.Relative), form, Token);
    }

    public static async Task<T> ReadAsync<T>(HttpResponseMessage response)
    {
        Assert.True(response.IsSuccessStatusCode, await response.Content.ReadAsStringAsync(Token));
        return (await response.Content.ReadFromJsonAsync<T>(Json, Token))!;
    }

    public async Task<T> QueryAsync<T>(Func<ExpimDbContext, Task<T>> query)
    {
        await using var scope = Services.CreateAsyncScope();
        return await query(scope.ServiceProvider.GetRequiredService<ExpimDbContext>());
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("ConnectionStrings:Expim", $"Data Source={_databasePath}");
        builder.UseSetting("Demo:Dataset", "");
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        SqliteConnection.ClearAllPools();
        File.Delete(_databasePath);
    }

    private static Product NewProduct(string sku, string wildberriesSku)
    {
        var product = Product.Create(sku, sku, "Дом").Value;
        product.ListOn(Marketplace.Ozon, sku);
        product.ListOn(Marketplace.Wildberries, wildberriesSku);
        return product;
    }
}
