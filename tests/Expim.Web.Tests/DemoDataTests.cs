using System.Net.Http.Json;
using Expim.Application.Analytics;
using Expim.Domain.Analytics;
using Expim.Domain.Sales;
using Microsoft.AspNetCore.Hosting;

namespace Expim.Web.Tests;

public sealed class DemoDataTests
{
    [Fact]
    public async Task Demo_files_load_without_errors()
    {
        await using var app = new TestApp();
        await using var demo = app.WithWebHostBuilder(builder => builder.UseSetting("Demo:Enabled", "true"));

        var imports = await demo.CreateClient().GetFromJsonAsync<List<ImportRecord>>("/api/imports", TestApp.Json, TestApp.Token);

        Assert.Equal(2, imports!.Count);
        Assert.All(imports, item => Assert.Equal(DateTimeKind.Utc, item.ImportedAtUtc.Kind));
        Assert.All(imports, item => Assert.True(item is { Rejected: 0, Added: > 5000 }));
    }

    [Theory]
    [InlineData("true", true)]
    [InlineData("false", false)]
    public async Task Demo_data_is_labelled(string enabled, bool isDemo)
    {
        await using var app = new TestApp();
        await using var demo = app.WithWebHostBuilder(builder => builder.UseSetting("Demo:Enabled", enabled));

        var about = await demo.CreateClient().GetFromJsonAsync<Dictionary<string, bool>>("/api/about", TestApp.Json, TestApp.Token);

        Assert.Equal(isDemo, about!["isDemo"]);
    }

    [Fact]
    public async Task Demo_shows_every_signal()
    {
        await using var app = new TestApp();
        await using var demo = app.WithWebHostBuilder(builder => builder.UseSetting("Demo:Enabled", "true"));

        var report = await demo.CreateClient().GetFromJsonAsync<AnalyticsReport>("/api/analytics", TestApp.Json, TestApp.Token);

        Assert.Equal(Enum.GetValues<ProductSignal>(), report!.Products.SelectMany(product => product.Signals).Distinct().Order());
        Assert.NotNull(report.PreviousTotals);
    }
}
