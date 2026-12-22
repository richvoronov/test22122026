using System.Net;
using Expim.Application.Importing;
using Expim.Domain.Operations;
using Microsoft.EntityFrameworkCore;

namespace Expim.Web.Tests;

public sealed class ImportTests
{
    private const string OzonSale = "OZ-1;01.12.2026;KTC-001;Доставка покупателю;2;1990,50;338,39;92,10";

    [Fact]
    public async Task Reports_of_both_marketplaces_become_the_same_operation()
    {
        await using var app = await TestApp.StartAsync();

        await app.ImportAsync("ozon", TestApp.OzonHeader, OzonSale);
        await app.ImportAsync("wildberries", TestApp.WildberriesHeader, "WB-1,2026-12-01,111,Продажа,2,1990.50,338.39,92.10");

        var operations = await SavedAsync(app);
        Assert.Equal([Marketplace.Ozon, Marketplace.Wildberries], operations.Select(item => item.Marketplace));
        Assert.All(operations, item => Assert.Equal(
            (OperationKind.Sale, new DateOnly(2026, 12, 1), 2, 199050L, 33839L, 9210L),
            (item.Kind, item.Date, item.Quantity, item.AmountKopecks, item.CommissionKopecks, item.LogisticsKopecks)));
        Assert.Equal(operations[0].ProductId, operations[1].ProductId);
    }

    [Fact]
    public async Task Repeated_import_changes_nothing()
    {
        await using var app = await TestApp.StartAsync();
        await app.ImportAsync("ozon", TestApp.OzonHeader, OzonSale);

        var second = await TestApp.ReadAsync<ImportResult>(await app.ImportAsync("ozon", TestApp.OzonHeader, OzonSale));

        Assert.Equal((0, 0, 1), (second.Added, second.Updated, second.Unchanged));
        Assert.Single(await SavedAsync(app));
    }

    [Fact]
    public async Task Corrected_row_replaces_the_saved_one()
    {
        await using var app = await TestApp.StartAsync();
        await app.ImportAsync("ozon", TestApp.OzonHeader, OzonSale);

        var second = await TestApp.ReadAsync<ImportResult>(
            await app.ImportAsync("ozon", TestApp.OzonHeader, OzonSale.Replace("92,10", "140,00", StringComparison.Ordinal)));

        Assert.Equal((0, 1, 0), (second.Added, second.Updated, second.Unchanged));
        Assert.Equal(14000, Assert.Single(await SavedAsync(app)).LogisticsKopecks);
    }

    [Fact]
    public async Task Return_keeps_the_number_of_its_sale()
    {
        await using var app = await TestApp.StartAsync();

        var result = await TestApp.ReadAsync<ImportResult>(await app.ImportAsync(
            "ozon", TestApp.OzonHeader, OzonSale, "OZ-1;05.12.2026;KTC-001;Возврат;1;995,25;169,19;60,00"));

        Assert.Equal(2, result.Added);
        Assert.Empty(result.Errors);
    }

    [Fact]
    public async Task Broken_rows_are_reported_by_line_and_do_not_stop_the_rest()
    {
        await using var app = await TestApp.StartAsync();

        var result = await TestApp.ReadAsync<ImportResult>(await app.ImportAsync(
            "ozon",
            TestApp.OzonHeader,
            "OZ-2;01.12.2026;ABC-999;Доставка покупателю;1;990,00;168,30;80,00",
            OzonSale,
            "OZ-3;2026-12-01;KTC-001;Доставка покупателю;1;990,00;168,30;80,00",
            "OZ-4;01.12.2026;KTC-001;Доставка покупателю;0;990,00;168,30;80,00",
            "OZ-5;01.12.2026;KTC-001;Штраф;1;990,00;168,30;80,00",
            "OZ-6;01.12.2026;KTC-001;Доставка покупателю;1;много;168,30;80,00",
            OzonSale));

        Assert.Equal(1, result.Added);
        Assert.Equal([2, 4, 5, 6, 7, 8], result.Errors.Select(error => error.Line));
        Assert.Contains("ABC-999", result.Errors[0].Message, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Report_of_another_marketplace_is_rejected_whole()
    {
        await using var app = await TestApp.StartAsync();

        var response = await app.ImportAsync("wildberries", TestApp.OzonHeader, OzonSale);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("srid", await response.Content.ReadAsStringAsync(TestApp.Token), StringComparison.Ordinal);
        Assert.Empty(await SavedAsync(app));
    }

    [Fact]
    public async Task Empty_file_is_rejected()
    {
        await using var app = await TestApp.StartAsync();

        Assert.Equal(HttpStatusCode.BadRequest, (await app.ImportAsync("ozon", "")).StatusCode);
    }

    [Fact]
    public async Task Unknown_marketplace_is_a_bad_request()
    {
        await using var app = await TestApp.StartAsync();

        Assert.Equal(HttpStatusCode.BadRequest, (await app.ImportAsync("amazon", TestApp.OzonHeader, OzonSale)).StatusCode);
    }

    private static Task<List<MarketplaceOperation>> SavedAsync(TestApp app) =>
        app.QueryAsync(db => db.Operations.OrderBy(item => item.Id).ToListAsync(TestApp.Token));
}
