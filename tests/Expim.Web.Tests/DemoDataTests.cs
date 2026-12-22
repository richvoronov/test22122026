using System.Net.Http.Json;
using Expim.Application.Storage;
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
}
