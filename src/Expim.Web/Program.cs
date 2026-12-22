using System.Text.Json;
using System.Text.Json.Serialization;
using Expim.Application.Analytics;
using Expim.Application.Catalog;
using Expim.Application.Demo;
using Expim.Application.Importing;
using Expim.Application.Storage;
using Expim.Web.Api;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddDbContext<ExpimDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Expim")));
builder.Services.AddScoped<GetAnalyticsUseCase>();
builder.Services.AddScoped<GetImportsUseCase>();
builder.Services.AddScoped<ImportReportUseCase>();
builder.Services.AddScoped<SetProductCostUseCase>();
builder.Services.AddScoped<DemoDataSeeder>();
builder.Services.AddProblemDetails();
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = false);
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.RespectRequiredConstructorParameters = true;
    options.SerializerOptions.Converters.Add(
        new JsonStringEnumConverter(JsonNamingPolicy.CamelCase, allowIntegerValues: false));
});

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseDefaultFiles();
app.UseStaticFiles();

var api = app.MapGroup("/api");
api.MapAnalytics();
api.MapProducts();
api.MapImports();
api.MapFallback(() => Results.Problem("Такого адреса нет", statusCode: StatusCodes.Status404NotFound));
app.MapFallbackToFile("index.html");

await using (var scope = app.Services.CreateAsyncScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ExpimDbContext>();
    await db.Database.MigrateAsync();
    if (app.Configuration.GetValue("Demo:Enabled", true))
    {
        var directory = Path.Combine(AppContext.BaseDirectory, "demo");
        await scope.ServiceProvider.GetRequiredService<DemoDataSeeder>().SeedAsync(directory, CancellationToken.None);
    }
}

await app.RunAsync();

public partial class Program;
