using System.Text.Json;
using System.Text.Json.Serialization;
using Expim.Application.Analytics;
using Expim.Application.Catalog;
using Expim.Application.Inventory;
using Expim.Application.Sales;
using Expim.Infrastructure;
using Expim.Web.Api;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddInfrastructure(builder.Configuration.GetConnectionString("Expim"));
builder.Services.AddScoped<GetAnalyticsUseCase>();
builder.Services.AddScoped<GetImportsUseCase>();
builder.Services.AddScoped<ImportReportUseCase>();
builder.Services.AddScoped<GetProductsUseCase>();
builder.Services.AddScoped<GetJournalUseCase>();
builder.Services.AddScoped<AddReceiptUseCase>();
builder.Services.AddScoped<AddSaleUseCase>();
builder.Services.AddScoped<DeleteReceiptUseCase>();
builder.Services.AddScoped<DeleteSaleUseCase>();
builder.Services.AddResponseCompression();
builder.Services.AddProblemDetails();
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = false);
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.RespectRequiredConstructorParameters = true;
    options.SerializerOptions.Converters.Add(
        new JsonStringEnumConverter(JsonNamingPolicy.CamelCase, allowIntegerValues: false));
});

var app = builder.Build();

app.UseResponseCompression();
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseDefaultFiles();
app.UseStaticFiles();

var demoDataset = app.Configuration["Demo:Dataset"] is { Length: > 0 } dataset ? dataset : null;

var api = app.MapGroup("/api");
api.MapAnalytics();
api.MapOperations();
api.MapImports();
app.MapGet("/health", () => Results.Ok());
api.MapGet("/about", () => new { demoDataset });
api.MapFallback(() => Results.Problem("Такого адреса нет", statusCode: StatusCodes.Status404NotFound));
app.MapFallbackToFile("index.html");

await app.Services.PrepareDatabaseAsync(demoDataset is null ? null : Path.Combine(AppContext.BaseDirectory, "demo", demoDataset));

await app.RunAsync();

public partial class Program;
