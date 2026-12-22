using Expim.Application.Importing;
using Expim.Domain.Operations;
using Microsoft.AspNetCore.Mvc;

namespace Expim.Web.Api;

internal static class ImportsEndpoints
{
    private const long MaxFileBytes = 20 * 1024 * 1024;

    public static void MapImports(this RouteGroupBuilder api)
    {
        api.MapGet("/imports", GetRecent);
        api.MapPost("/imports/{marketplace}", Import)
            .DisableAntiforgery()
            .WithMetadata(new RequestSizeLimitAttribute(MaxFileBytes));
    }

    private static async Task<IResult> GetRecent(GetImportsUseCase getImports, CancellationToken cancellationToken) =>
        Results.Ok(await getImports.ExecuteAsync(cancellationToken));

    private static async Task<IResult> Import(
        WireEnum<Marketplace> marketplace, IFormFile file, ImportReportUseCase importReport, CancellationToken cancellationToken)
    {
        await using var content = file.OpenReadStream();
        var result = await importReport.ExecuteAsync(marketplace.Value, file.FileName, content, cancellationToken);
        return result.Failed ? ApiProblem.From(result.Failure) : Results.Ok(result.Value);
    }
}
