using System.Net;
using Expim.Application.Analytics;
using Expim.Application.Sales;
using Expim.Domain.Analytics;

namespace Expim.Web.Tests;

// PET-002 has no receipts until a test adds them
public sealed class StockTests
{
    private const int Product = 2;

    [Fact]
    public async Task New_sale_and_receipt_recalculate_profit_and_stock()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 1, 100_00);
        await app.ReceiveAsync(Product, "2026-12-02", 2, 200_00);

        var sale = await SellAsync(app, "2026-12-05", quantity: 2);

        Assert.Equal(0, sale.MissingUnits);
        var product = await ProductAsync(app);
        // 2 × 500 − 50 − 30 − 20 − (100 + 200)
        Assert.Equal((600_00L, 300_00L), (product.Pnl.Profit!.Value, product.Pnl.CostOfGoods));
        Assert.Equal(new StockDto(1, 200_00), product.Stock);
    }

    [Fact]
    public async Task Receipt_dated_earlier_changes_the_cost_of_later_sales()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-02", 5, 200_00);
        await SellAsync(app, "2026-12-05", quantity: 2);

        await app.ReceiveAsync(Product, "2026-12-01", 1, 50_00);

        var product = await ProductAsync(app);
        Assert.Equal(250_00, product.Pnl.CostOfGoods);
        Assert.Equal(new StockDto(4, 800_00), product.Stock);
    }

    [Fact]
    public async Task Sale_above_the_stock_has_unknown_profit_until_goods_are_received()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 1, 100_00);

        Assert.Equal(1, (await SellAsync(app, "2026-12-05", quantity: 2)).MissingUnits);
        var product = await ProductAsync(app);
        Assert.Null(product.Pnl.Profit);
        Assert.Equal((1, ProductSignal.Shortage), (product.MissingUnits, Assert.Single(product.Signals)));

        await app.ReceiveAsync(Product, "2026-12-04", 1, 100_00);

        Assert.Equal(700_00, (await ProductAsync(app)).Pnl.Profit);
    }

    [Fact]
    public async Task Correction_of_an_old_sale_recalculates_the_later_ones()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 2, 100_00);
        await app.ReceiveAsync(Product, "2026-12-01", 5, 300_00);
        await app.ImportAsync("ozon", TestApp.OzonHeader, Sale("OZ-1", 5, quantity: 2), Sale("OZ-2", 6, quantity: 1));
        Assert.Equal(500_00, (await ProductAsync(app)).Pnl.CostOfGoods);

        await app.ImportAsync("ozon", TestApp.OzonHeader, Sale("OZ-1", 5, quantity: 1));

        Assert.Equal(200_00, (await ProductAsync(app)).Pnl.CostOfGoods);

        static string Sale(string number, int day, int quantity) =>
            $"{number};0{day}.12.2026;PET-002;Доставка покупателю;{quantity};500,00;0,00;0,00";
    }

    [Fact]
    public async Task Return_puts_goods_back_at_the_price_they_were_sold_from()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 1, 100_00);
        await app.ReceiveAsync(Product, "2026-12-02", 1, 300_00);

        await app.ImportAsync(
            "ozon", TestApp.OzonHeader,
            "OZ-1;05.12.2026;PET-002;Доставка покупателю;1;500,00;0,00;0,00",
            "OZ-1;06.12.2026;PET-002;Возврат;1;500,00;0,00;0,00");

        var product = await ProductAsync(app);
        Assert.Equal(0, product.Pnl.CostOfGoods);
        Assert.Equal(new StockDto(2, 400_00), product.Stock);
    }

    [Fact]
    public async Task Stock_is_shown_as_of_the_end_of_the_period()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 3, 100_00);
        await SellAsync(app, "2026-12-05", quantity: 2);

        Assert.Equal(new StockDto(3, 300_00), (await ProductAsync(app, "?from=2026-12-01&to=2026-12-04")).Stock);
        Assert.Equal(new StockDto(1, 100_00), (await ProductAsync(app, "?from=2026-12-01&to=2026-12-05")).Stock);
    }

    [Fact]
    public async Task Marketplace_filter_does_not_change_the_shared_stock()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 5, 100_00);
        await app.ImportAsync("wildberries", TestApp.WildberriesHeader, "WB-1,2026-12-05,222,Продажа,1,500.00,0.00,0.00");
        await app.ImportAsync("ozon", TestApp.OzonHeader, "OZ-1;07.12.2026;PET-002;Доставка покупателю;2;1000,00;0,00;0,00");

        var all = await ReportAsync(app, "");
        var wildberries = await ReportAsync(app, "?marketplace=wildberries");

        Assert.Equal((all.From, all.To, all.Stock), (wildberries.From, wildberries.To, wildberries.Stock));
    }

    [Fact]
    public async Task Shortage_on_one_marketplace_hides_profit_on_the_other()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 1, 100_00);
        await app.ImportAsync("ozon", TestApp.OzonHeader, "OZ-1;05.12.2026;PET-002;Доставка покупателю;1;500,00;0,00;0,00");
        await app.ImportAsync("wildberries", TestApp.WildberriesHeader, "WB-1,2026-12-06,222,Продажа,1,500.00,0.00,0.00");

        var all = await ProductAsync(app);
        var ozon = await ProductAsync(app, "?from=2026-12-01&to=2026-12-10&marketplace=ozon");

        Assert.Equal((null, null), (all.Pnl.Profit, ozon.Pnl.Profit));
        Assert.Equal((1, 1), (all.MissingUnits, ozon.MissingUnits));
    }

    [Fact]
    public async Task Return_of_a_short_sale_does_not_raise_the_shortage()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 3, 100_00);
        await app.ImportAsync(
            "ozon", TestApp.OzonHeader,
            "OZ-1;05.12.2026;PET-002;Доставка покупателю;10;5000,00;0,00;0,00",
            "OZ-1;06.12.2026;PET-002;Возврат;10;5000,00;0,00;0,00");

        var product = await ProductAsync(app);

        Assert.Equal(7, product.MissingUnits);
        Assert.Contains(ProductSignal.Shortage, product.Signals);
    }

    [Fact]
    public async Task Return_without_its_sale_is_not_called_a_shortage()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 3, 100_00);
        await app.ImportAsync("wildberries", TestApp.WildberriesHeader, "OZ-1,2026-12-06,222,Возврат,1,500.00,0.00,0.00");

        var product = await ProductAsync(app);

        Assert.Equal((0, 1), (product.MissingUnits, product.UnmatchedReturns));
        Assert.Contains(ProductSignal.UnmatchedReturn, product.Signals);
        Assert.Equal(new StockDto(3, 300_00), product.Stock);
    }

    [Fact]
    public async Task Repeated_request_is_stored_once()
    {
        await using var app = await TestApp.StartAsync();
        var receipt = new { requestId = Guid.NewGuid(), productId = Product, date = "2026-12-01", quantity = 5, unitCost = 100_00 };
        var sale = NewSale("2026-12-05", 1, Product, 500_00);

        await app.PostAsync("/api/receipts", receipt);
        await app.PostAsync("/api/receipts", receipt);
        var first = await TestApp.ReadAsync<AddedSale>(await app.PostAsync("/api/sales", sale));
        var second = await TestApp.ReadAsync<AddedSale>(await app.PostAsync("/api/sales", sale));

        Assert.Equal(first, second);
        var product = await ProductAsync(app);
        Assert.Equal((1, new StockDto(4, 400_00)), (product.Pnl.SoldUnits, product.Stock));
    }

    [Fact]
    public async Task Deleted_entries_leave_no_trace_in_profit_and_stock()
    {
        await using var app = await TestApp.StartAsync();
        await app.ReceiveAsync(Product, "2026-12-01", 1, 100_00);
        await app.ReceiveAsync(Product, "2026-12-02", 1, 300_00);
        var sale = await SellAsync(app, "2026-12-05", quantity: 1);
        var journal = await TestApp.ReadAsync<Journal>(await app.CreateClient().GetAsync(
            new Uri("/api/journal?from=2026-12-01&to=2026-12-10", UriKind.Relative), TestApp.Token));
        var oldest = journal.Receipts.Single(receipt => receipt.UnitCost == 100_00);

        Assert.Equal(HttpStatusCode.NoContent, await DeleteAsync(app, $"/api/receipts/{oldest.Id}"));
        Assert.Equal(300_00, (await ProductAsync(app)).Pnl.CostOfGoods);

        Assert.Equal(HttpStatusCode.NoContent, await DeleteAsync(app, $"/api/sales/{sale.Number}"));
        var product = await ProductAsync(app);
        Assert.Equal((0, 0L, new StockDto(1, 300_00)), (product.Pnl.SoldUnits, product.Pnl.Advertising, product.Stock));
    }

    [Fact]
    public async Task Sale_from_a_marketplace_report_cannot_be_deleted()
    {
        await using var app = await TestApp.StartAsync();
        await app.ImportAsync("ozon", TestApp.OzonHeader, "OZ-1;05.12.2026;PET-002;Доставка покупателю;1;500,00;0,00;0,00");

        Assert.Equal(HttpStatusCode.NotFound, await DeleteAsync(app, "/api/sales/OZ-1"));
    }

    [Theory]
    [InlineData(99, "2026-12-01", 1, 100, HttpStatusCode.NotFound)]
    [InlineData(Product, "2026-12-01", 0, 100, HttpStatusCode.BadRequest)]
    [InlineData(Product, "2026-12-01", 1, 0, HttpStatusCode.BadRequest)]
    [InlineData(Product, "2062-12-01", 1, 100, HttpStatusCode.BadRequest)]
    public async Task Wrong_entry_is_rejected(int productId, string date, int quantity, long price, HttpStatusCode expected)
    {
        await using var app = await TestApp.StartAsync();

        var receipt = await app.PostAsync("/api/receipts", new { requestId = Guid.NewGuid(), productId, date, quantity, unitCost = price });
        var sale = await app.PostAsync("/api/sales", NewSale(date, quantity, productId, price));

        Assert.Equal((expected, expected), (receipt.StatusCode, sale.StatusCode));
    }

    [Fact]
    public async Task Huge_price_is_rejected_instead_of_overflowing()
    {
        await using var app = await TestApp.StartAsync();

        Assert.Equal(HttpStatusCode.BadRequest, (await app.PostAsync("/api/sales", NewSale("2026-12-01", 100_000, Product, long.MaxValue))).StatusCode);
    }

    private static async Task<AddedSale> SellAsync(TestApp app, string date, int quantity) =>
        await TestApp.ReadAsync<AddedSale>(await app.PostAsync("/api/sales", NewSale(date, quantity, Product, 500_00)));

    private static object NewSale(string date, int quantity, int productId, long unitPrice) =>
        new { requestId = Guid.NewGuid(), marketplace = "ozon", productId, date, quantity, unitPrice, commission = 50_00, logistics = 30_00, advertising = 20_00 };

    private static async Task<ProductDto> ProductAsync(TestApp app, string query = "?from=2026-12-01&to=2026-12-10") =>
        (await ReportAsync(app, query)).Products.Single(product => product.Id == Product);

    private static async Task<AnalyticsReport> ReportAsync(TestApp app, string query) =>
        await TestApp.ReadAsync<AnalyticsReport>(
            await app.CreateClient().GetAsync(new Uri($"/api/analytics{query}", UriKind.Relative), TestApp.Token));

    private static async Task<HttpStatusCode> DeleteAsync(TestApp app, string path) =>
        (await app.CreateClient().DeleteAsync(new Uri(path, UriKind.Relative), TestApp.Token)).StatusCode;
}
