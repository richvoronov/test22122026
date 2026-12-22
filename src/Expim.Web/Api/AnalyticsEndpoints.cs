using Expim.Application.Analytics;
using Expim.Domain.Operations;

namespace Expim.Web.Api;

internal static class AnalyticsEndpoints
{
    public static void MapAnalytics(this RouteGroupBuilder api) => api.MapGet("/analytics", Get);

    private static async Task<IResult> Get(
        DateOnly? from, DateOnly? to, WireEnum<Marketplace>? marketplace, GetAnalyticsUseCase getAnalytics,
        CancellationToken cancellationToken)
    {
        var report = await getAnalytics.ExecuteAsync(from, to, marketplace?.Value, cancellationToken);
        if (report.Failed)
            return ApiProblem.From(report.Failure);
        return report.Value is null ? Results.NoContent() : Results.Ok(report.Value);
    }
}
