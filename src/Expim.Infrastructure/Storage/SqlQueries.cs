namespace Expim.Infrastructure.Storage;

internal static class SqlQueries
{
    public static readonly string SalesTotals = Read("sales-totals.sql");
    public static readonly string StockBalances = Read("stock-balances.sql");

    private static string Read(string name)
    {
        using var stream = typeof(SqlQueries).Assembly.GetManifestResourceStream(name)
            ?? throw new InvalidOperationException($"No embedded query {name}");
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }
}
