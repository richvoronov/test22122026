using Expim.Domain;
using Expim.Domain.Sales;

namespace Expim.Application.Sales;

public interface IReportReader
{
    Task<Result<ParsedReport>> ReadAsync(Marketplace marketplace, Stream content, CancellationToken cancellationToken);
}

public sealed record ParsedReport(IReadOnlyList<ReportRow> Rows, IReadOnlyList<RowError> Errors);

public sealed record ReportRow(
    int Line, string ExternalId, string ExternalSku, OperationKind Kind, DateOnly Date,
    int Quantity, Money Amount, Money Commission, Money Logistics);

public sealed record RowError(int Line, string Message);
