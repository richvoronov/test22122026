using System.Globalization;
using Expim.Domain;
using Expim.Domain.Sales;

namespace Expim.Infrastructure.Reports;

internal sealed record ReportFormat
{
    public required Marketplace Marketplace { get; init; }
    public required string Delimiter { get; init; }
    public required string DateFormat { get; init; }
    public required CultureInfo Culture { get; init; }
    public required ReportColumns Columns { get; init; }
    public required IReadOnlyDictionary<string, OperationKind> Kinds { get; init; }

    public static ReportFormat For(Marketplace marketplace) => marketplace switch
    {
        Marketplace.Ozon => Ozon,
        Marketplace.Wildberries => Wildberries,
        _ => throw new ArgumentOutOfRangeException(nameof(marketplace), marketplace, "No report format"),
    };

    private static readonly ReportFormat Ozon = new()
    {
        Marketplace = Marketplace.Ozon,
        Delimiter = ";",
        DateFormat = "dd.MM.yyyy",
        Culture = CultureInfo.GetCultureInfo("ru-RU"),
        Columns = new(
            ExternalId: "Номер отправления", Date: "Дата начисления", ExternalSku: "Артикул",
            Kind: "Тип начисления", Quantity: "Количество", Amount: "Сумма",
            Commission: "Комиссия", Logistics: "Логистика"),
        Kinds = new Dictionary<string, OperationKind>(StringComparer.OrdinalIgnoreCase)
        {
            ["Доставка покупателю"] = OperationKind.Sale,
            ["Возврат"] = OperationKind.Return,
            ["Продвижение"] = OperationKind.Advertising,
            ["Размещение"] = OperationKind.Storage,
            ["Прочие удержания"] = OperationKind.OtherFee,
        },
    };

    private static readonly ReportFormat Wildberries = new()
    {
        Marketplace = Marketplace.Wildberries,
        Delimiter = ",",
        DateFormat = "yyyy-MM-dd",
        Culture = CultureInfo.InvariantCulture,
        Columns = new(
            ExternalId: "srid", Date: "rr_dt", ExternalSku: "nm_id",
            Kind: "doc_type_name", Quantity: "quantity", Amount: "retail_amount",
            Commission: "commission_rub", Logistics: "delivery_rub"),
        Kinds = new Dictionary<string, OperationKind>(StringComparer.OrdinalIgnoreCase)
        {
            ["Продажа"] = OperationKind.Sale,
            ["Возврат"] = OperationKind.Return,
            ["Реклама"] = OperationKind.Advertising,
            ["Хранение"] = OperationKind.Storage,
            ["Удержание"] = OperationKind.OtherFee,
        },
    };
}

internal sealed record ReportColumns(
    string ExternalId, string Date, string ExternalSku, string Kind,
    string Quantity, string Amount, string Commission, string Logistics)
{
    public IReadOnlyList<string> All => [ExternalId, Date, ExternalSku, Kind, Quantity, Amount, Commission, Logistics];
}
