using System.Net;
using System.Net.Http.Json;
using Expim.Application.Analytics;
using Expim.Domain;
using Expim.Domain.Analytics;

namespace Expim.Web.Tests;

public sealed class AnalyticsTests
{
    [Fact]
    public async Task Report_without_operations_is_empty()
    {
        await using var app = await TestApp.StartAsync();

        Assert.Equal(HttpStatusCode.NoContent, (await GetAsync(app, "")).StatusCode);
    }

    [Fact]
    public async Task Totals_days_and_products_agree()
    {
        await using var app = await StartWithSalesAsync();

        var report = await ReportAsync(app, "?from=2026-12-01&to=2026-12-03");

        // Ozon: 1000 − 170 − 80 − 300 = 450; Wildberries: 900 − 180 − 70 − 300 = 350
        Assert.Equal(800_00, report.Totals.Profit);
        Assert.Equal(800_00, report.Days.Sum(day => day.Profit));
        Assert.Equal([new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 2), new DateOnly(2026, 12, 3)], report.Days.Select(day => day.Date));
        Assert.Equal([(Marketplace.Ozon, 450_00L), (Marketplace.Wildberries, 350_00L)], report.Marketplaces.Select(item => (item.Marketplace, item.Pnl.Profit!.Value)));
        Assert.Equal(report.Totals.Revenue, report.Products.Sum(product => product.Pnl.Revenue));
    }

    [Fact]
    public async Task Marketplace_filter_narrows_the_whole_report()
    {
        await using var app = await StartWithSalesAsync();

        var report = await ReportAsync(app, "?from=2026-12-01&to=2026-12-03&marketplace=ozon");

        Assert.Equal(450_00, report.Totals.Profit);
        Assert.Equal(Marketplace.Ozon, Assert.Single(report.Marketplaces).Marketplace);
    }

    [Fact]
    public async Task Product_without_a_cost_has_unknown_profit_until_it_is_set()
    {
        await using var app = await TestApp.StartAsync();
        await app.ImportAsync("ozon", TestApp.OzonHeader, "OZ-1;01.12.2026;PET-002;Доставка покупателю;1;790,00;134,30;62,00");

        var product = Assert.Single((await ReportAsync(app, "")).Products);
        Assert.Null(product.Pnl.Profit);
        Assert.Equal([ProductSignal.MissingCost], product.Signals);

        Assert.Equal(HttpStatusCode.NoContent, (await SetCostAsync(app, product.Id, "2026-12-01", 250_00)).StatusCode);

        product = Assert.Single((await ReportAsync(app, "")).Products);
        Assert.Equal(343_70, product.Pnl.Profit);
        Assert.Empty(product.Signals);
    }

    [Fact]
    public async Task New_cost_does_not_change_earlier_profit()
    {
        await using var app = await StartWithSalesAsync();
        var before = await ReportAsync(app, "?from=2026-12-01&to=2026-12-01");

        await SetCostAsync(app, before.Products[0].Id, "2026-12-02", 500_00);

        Assert.Equal(before.Totals.Profit, (await ReportAsync(app, "?from=2026-12-01&to=2026-12-01")).Totals.Profit);
        Assert.Equal(150_00, (await ReportAsync(app, "?from=2026-12-02&to=2026-12-02")).Totals.Profit);
    }

    [Fact]
    public async Task Days_count_back_from_the_last_day_with_data()
    {
        await using var app = await StartWithSalesAsync();

        var report = await ReportAsync(app, "?days=2");

        Assert.Equal((new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 2)), (report.From, report.To));
    }

    [Fact]
    public async Task Comparison_needs_a_fully_covered_previous_period()
    {
        await using var app = await StartWithSalesAsync();

        await app.ImportAsync("ozon", TestApp.OzonHeader, "OZ-2;02.12.2026;KTC-001;Доставка покупателю;1;1000,00;170,00;80,00");

        Assert.Equal(450_00, (await ReportAsync(app, "?from=2026-12-02&to=2026-12-02&marketplace=ozon")).PreviousTotals?.Profit);
        Assert.Null((await ReportAsync(app, "?from=2026-12-01&to=2026-12-02&marketplace=ozon")).PreviousTotals);
    }

    [Fact]
    public async Task Comparison_needs_data_of_every_marketplace_for_both_periods()
    {
        await using var app = await TestApp.StartAsync();
        await app.ImportAsync("ozon", TestApp.OzonHeader, Ozon(1), Ozon(2), Ozon(3), Ozon(4));
        await app.ImportAsync("wildberries", TestApp.WildberriesHeader, Wildberries(3), Wildberries(4));

        Assert.NotNull((await ReportAsync(app, "?from=2026-12-03&to=2026-12-04&marketplace=ozon")).PreviousTotals);
        Assert.Null((await ReportAsync(app, "?from=2026-12-03&to=2026-12-04&marketplace=wildberries")).PreviousTotals);
        Assert.Null((await ReportAsync(app, "?from=2026-12-03&to=2026-12-04")).PreviousTotals);
        Assert.Null((await ReportAsync(app, "?from=2026-12-04&to=2026-12-05&marketplace=ozon")).PreviousTotals);

        static string Ozon(int day) => $"OZ-{day};0{day}.12.2026;KTC-001;Доставка покупателю;1;1000,00;170,00;80,00";
        static string Wildberries(int day) => $"WB-{day},2026-12-0{day},111,Продажа,1,900.00,180.00,70.00";
    }

    [Fact]
    public async Task Cost_without_a_date_is_a_bad_request()
    {
        await using var app = await TestApp.StartAsync();

        var response = await app.CreateClient().PutAsJsonAsync("/api/products/1/cost", new { unitCost = 100 }, TestApp.Token);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData("?from=2026-12-03&to=2026-12-01")]
    [InlineData("?from=2020-01-01&to=2026-12-01")]
    [InlineData("?days=0")]
    [InlineData("?days=2000000000")]
    [InlineData("?from=yesterday")]
    [InlineData("?marketplace=amazon")]
    public async Task Wrong_query_is_a_bad_request(string query)
    {
        await using var app = await StartWithSalesAsync();

        Assert.Equal(HttpStatusCode.BadRequest, (await GetAsync(app, query)).StatusCode);
    }

    [Theory]
    [InlineData("2062-12-01")]
    [InlineData("0206-12-01")]
    public async Task Cost_date_with_a_mistyped_year_is_a_bad_request(string date)
    {
        await using var app = await TestApp.StartAsync();

        Assert.Equal(HttpStatusCode.BadRequest, (await SetCostAsync(app, 1, date, 100)).StatusCode);
    }

    [Fact]
    public async Task Cost_of_an_unknown_product_is_not_found()
    {
        await using var app = await TestApp.StartAsync();

        Assert.Equal(HttpStatusCode.NotFound, (await SetCostAsync(app, 999, "2026-12-01", 100)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await SetCostAsync(app, 1, "2026-12-01", 0)).StatusCode);
    }

    private static async Task<TestApp> StartWithSalesAsync()
    {
        var app = await TestApp.StartAsync();
        await app.ImportAsync("ozon", TestApp.OzonHeader, "OZ-1;01.12.2026;KTC-001;Доставка покупателю;1;1000,00;170,00;80,00");
        await app.ImportAsync("wildberries", TestApp.WildberriesHeader, "WB-1,2026-12-02,111,Продажа,1,900.00,180.00,70.00");
        return app;
    }

    private static Task<HttpResponseMessage> GetAsync(TestApp app, string query) =>
        app.CreateClient().GetAsync(new Uri($"/api/analytics{query}", UriKind.Relative), TestApp.Token);

    private static async Task<AnalyticsReport> ReportAsync(TestApp app, string query) =>
        await TestApp.ReadAsync<AnalyticsReport>(await GetAsync(app, query));

    private static Task<HttpResponseMessage> SetCostAsync(TestApp app, int productId, string from, long kopecks) =>
        app.CreateClient().PutAsJsonAsync($"/api/products/{productId}/cost", new { effectiveFrom = from, unitCost = kopecks }, TestApp.Token);
}
