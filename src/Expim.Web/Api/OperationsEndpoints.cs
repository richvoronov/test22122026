using Expim.Application.Analytics;
using Expim.Application.Catalog;
using Expim.Application.Inventory;
using Expim.Application.Sales;
using Expim.Domain;

namespace Expim.Web.Api;

internal sealed record NewReceiptRequest(int ProductId, DateOnly Date, int Quantity, long UnitCost);

internal sealed record NewSaleRequest(
    Marketplace Marketplace, int ProductId, DateOnly Date, int Quantity,
    long UnitPrice, long Commission, long Logistics, long Advertising);

internal static class OperationsEndpoints
{
    public static void MapOperations(this RouteGroupBuilder api)
    {
        api.MapGet("/products", GetProducts);
        api.MapGet("/journal", GetJournal);
        api.MapPost("/receipts", AddReceipt);
        api.MapPost("/sales", AddSale);
    }

    private static async Task<IResult> GetProducts(GetProductsUseCase getProducts, CancellationToken cancellationToken) =>
        Results.Ok(await getProducts.ExecuteAsync(cancellationToken));

    private static async Task<IResult> GetJournal(
        DateOnly from, DateOnly to, WireEnum<Marketplace>? marketplace, GetJournalUseCase getJournal, CancellationToken cancellationToken)
    {
        var journal = await getJournal.ExecuteAsync(from, to, marketplace?.Value, cancellationToken);
        return journal.Failed ? ApiProblem.From(journal.Failure) : Results.Ok(journal.Value);
    }

    private static async Task<IResult> AddReceipt(
        NewReceiptRequest request, AddReceiptUseCase addReceipt, CancellationToken cancellationToken)
    {
        var receipt = await addReceipt.ExecuteAsync(
            new ProductId(request.ProductId), request.Date, request.Quantity, request.UnitCost, cancellationToken);
        return receipt.Failed ? ApiProblem.From(receipt.Failure) : Results.Ok(new { id = receipt.Value.Value });
    }

    private static async Task<IResult> AddSale(NewSaleRequest request, AddSaleUseCase addSale, CancellationToken cancellationToken)
    {
        var sale = await addSale.ExecuteAsync(
            new NewSale(
                request.Marketplace, new ProductId(request.ProductId), request.Date, request.Quantity,
                request.UnitPrice, request.Commission, request.Logistics, request.Advertising),
            cancellationToken);
        return sale.Failed ? ApiProblem.From(sale.Failure) : Results.Ok(sale.Value);
    }
}
