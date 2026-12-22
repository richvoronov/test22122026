using Expim.Application.Catalog;

namespace Expim.Web.Api;

internal sealed record SetCostRequest(DateOnly EffectiveFrom, long UnitCost);

internal static class ProductsEndpoints
{
    public static void MapProducts(this RouteGroupBuilder api) => api.MapPut("/products/{id:int}/cost", SetCost);

    private static async Task<IResult> SetCost(
        int id, SetCostRequest request, SetProductCostUseCase setCost, CancellationToken cancellationToken)
    {
        var cost = await setCost.ExecuteAsync(id, request.EffectiveFrom, request.UnitCost, cancellationToken);
        return cost.Failed ? ApiProblem.From(cost.Failure) : Results.NoContent();
    }
}
