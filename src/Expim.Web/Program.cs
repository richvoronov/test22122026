using System.Text.Json;
using System.Text.Json.Serialization;
using Expim.Application.Analytics;
using Expim.Application.Catalog;
using Expim.Application.Sales;
using Expim.Infrastructure;
using Expim.Web.Api;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddInfrastructure(builder.Configuration.GetConnectionString("Expim"));
builder.Services.AddScoped<GetAnalyticsUseCase>();
builder.Services.AddScoped<GetImportsUseCase>();
builder.Services.AddScoped<ImportReportUseCase>();
builder.Services.AddScoped<SetProductCostUseCase>();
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
api.MapGet("/about", (IConfiguration configuration) => new { isDemo = configuration.GetValue("Demo:Enabled", true) });
api.MapFallback(() => Results.Problem("Такого адреса нет", statusCode: StatusCodes.Status404NotFound));
app.MapFallbackToFile("index.html");

var demoDirectory = app.Configuration.GetValue("Demo:Enabled", true) ? Path.Combine(AppContext.BaseDirectory, "demo") : null;
await app.Services.PrepareDatabaseAsync(demoDirectory);

await app.RunAsync();

public partial class Program;
