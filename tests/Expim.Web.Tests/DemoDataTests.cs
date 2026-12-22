using System.Net.Http.Json;
using Expim.Application.Analytics;
using Expim.Domain;
using Expim.Domain.Analytics;
using Expim.Domain.Sales;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Expim.Web.Tests;

public sealed class DemoDataTests
{
    [Fact]
    public async Task Assignment_data_gives_the_expected_report()
    {
        await using var app = new TestApp();
        await using var demo = With(app, "assignment");

        var report = await GetAsync<AnalyticsReport>(demo, "/api/analytics");

        Assert.Equal((6900_00L, 4000_00L, 1610_00L), (report.Totals.Revenue, report.Totals.CostOfGoods, report.Totals.Profit!.Value));
        Assert.Equal(0.2333m, report.Totals.Margin);
        Assert.Equal(new StockDto(4, 2800_00), report.Stock);
        Assert.Equal([("A", 850_00L, 1000_00L), ("B", 760_00L, 1800_00L)],
            report.Products.OrderBy(product => product.Sku).Select(product => (product.Sku, product.Pnl.Profit!.Value, product.Stock.Value)));
        Assert.Equal([(Marketplace.Ozon, 1410_00L), (Marketplace.Wildberries, 200_00L)],
            report.Marketplaces.Select(item => (item.Marketplace, item.Pnl.Profit!.Value)));
    }

    [Fact]
    public async Task Assignment_sale_shows_the_batches_it_was_made_of()
    {
        await using var app = new TestApp();
        await using var demo = With(app, "assignment");

        var journal = await GetAsync<Journal>(demo, "/api/journal?from=2026-12-01&to=2026-12-07");

        var sale = journal.Operations.Single(item => item is { Kind: OperationKind.Sale, ProductName: "Товар А", Marketplace: Marketplace.Ozon });
        Assert.Equal(1800_00, sale.Cost);
        Assert.Equal([(1, 800_00L), (1, 1000_00L)], sale.Batches.Select(batch => (batch.Quantity, batch.UnitCost)));
        Assert.Equal([3, 1, 0], journal.Receipts.Select(receipt => receipt.Remaining));
    }

    [Fact]
    public async Task Large_data_shows_every_signal_and_keeps_stock_consistent()
    {
        await using var app = new TestApp();
        await using var demo = With(app, "large");

        var report = await GetAsync<AnalyticsReport>(demo, "/api/analytics");

        // Every return in the generated data belongs to a sale
        Assert.Equal(Enum.GetValues<ProductSignal>().Except([ProductSignal.UnmatchedReturn]), report.Products.SelectMany(product => product.Signals).Distinct().Order());
        Assert.NotNull(report.PreviousTotals);

        var journal = await GetAsync<Journal>(demo, "/api/journal?from=2026-09-23&to=2026-12-21");
        Assert.Equal(
            journal.Receipts.Sum(receipt => receipt.Quantity),
            journal.Operations.Sum(item => item.Batches.Sum(batch => batch.Quantity)) + journal.Receipts.Sum(receipt => receipt.Remaining));
        Assert.Equal(
            journal.Receipts.Sum(receipt => receipt.Quantity * receipt.UnitCost),
            journal.Operations.Sum(item => item.Batches.Sum(batch => batch.Quantity * batch.UnitCost))
                + journal.Receipts.Sum(receipt => receipt.Remaining * receipt.UnitCost));
    }

    [Theory]
    [InlineData("assignment", "assignment")]
    [InlineData("", null)]
    public async Task Demo_data_is_labelled(string dataset, string? expected)
    {
        await using var app = new TestApp();
        await using var demo = With(app, dataset);

        Assert.Equal(expected, (await GetAsync<Dictionary<string, string?>>(demo, "/api/about"))["demoDataset"]);
    }

    private static WebApplicationFactory<Program> With(TestApp app, string dataset) =>
        app.WithWebHostBuilder(builder => builder.UseSetting("Demo:Dataset", dataset));

    private static async Task<T> GetAsync<T>(WebApplicationFactory<Program> app, string path) =>
        (await app.CreateClient().GetFromJsonAsync<T>(path, TestApp.Json, TestApp.Token))!;
}
