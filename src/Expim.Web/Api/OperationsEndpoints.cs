using Expim.Application.Analytics;
using Expim.Application.Catalog;
using Expim.Application.Inventory;
using Expim.Application.Sales;
using Expim.Domain;
using Expim.Domain.Inventory;

namespace Expim.Web.Api;

internal sealed record NewReceiptRequest(Guid RequestId, int ProductId, DateOnly Date, int Quantity, long UnitCost);

internal sealed record NewSaleRequest(
    Guid RequestId, Marketplace Marketplace, int ProductId, DateOnly Date, int Quantity,
    long UnitPrice, long Commission, long Logistics, long Advertising);

internal static class OperationsEndpoints
{
    public static void MapOperations(this RouteGroupBuilder api)
    {
        api.MapGet("/products", GetProducts);
        api.MapGet("/journal", GetJournal);
        api.MapPost("/receipts", AddReceipt);
        api.MapPost("/sales", AddSale);
        api.MapDelete("/receipts/{id:int}", DeleteReceipt);
        api.MapDelete("/sales/{number}", DeleteSale);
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
            request.RequestId, new ProductId(request.ProductId), request.Date, request.Quantity, request.UnitCost, cancellationToken);
        return receipt.Failed ? ApiProblem.From(receipt.Failure) : Results.NoContent();
    }

    private static async Task<IResult> AddSale(NewSaleRequest request, AddSaleUseCase addSale, CancellationToken cancellationToken)
    {
        var sale = await addSale.ExecuteAsync(
            new NewSale(
                request.RequestId, request.Marketplace, new ProductId(request.ProductId), request.Date, request.Quantity,
                request.UnitPrice, request.Commission, request.Logistics, request.Advertising),
            cancellationToken);
        return sale.Failed ? ApiProblem.From(sale.Failure) : Results.Ok(sale.Value);
    }

    private static async Task<IResult> DeleteReceipt(
        int id, DeleteReceiptUseCase deleteReceipt, CancellationToken cancellationToken)
    {
        var deleted = await deleteReceipt.ExecuteAsync(new ReceiptId(id), cancellationToken);
        return deleted.Failed ? ApiProblem.From(deleted.Failure) : Results.NoContent();
    }

    private static async Task<IResult> DeleteSale(
        string number, DeleteSaleUseCase deleteSale, CancellationToken cancellationToken)
    {
        var deleted = await deleteSale.ExecuteAsync(number, cancellationToken);
        return deleted.Failed ? ApiProblem.From(deleted.Failure) : Results.NoContent();
    }
}
