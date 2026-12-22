using Expim.Domain;

namespace Expim.Web.Api;

internal static class ApiProblem
{
    public static IResult From(Failure failure) => Results.Problem(failure.Message, statusCode: failure.Kind switch
    {
        FailureKind.Invalid => StatusCodes.Status400BadRequest,
        FailureKind.NotFound => StatusCodes.Status404NotFound,
        FailureKind.Conflict => StatusCodes.Status409Conflict,
        _ => throw new ArgumentOutOfRangeException(nameof(failure), failure.Kind, "Unknown failure kind"),
    });
}
