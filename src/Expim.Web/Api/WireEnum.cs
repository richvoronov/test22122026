namespace Expim.Web.Api;

// Route and query binding of enums is case-sensitive and accepts numbers, unlike JSON in the body
internal readonly record struct WireEnum<T>(T Value) where T : struct, Enum
{
    public static bool TryParse(string? text, out WireEnum<T> result)
    {
        var name = Array.Find(Enum.GetNames<T>(), item => item.Equals(text, StringComparison.OrdinalIgnoreCase));
        result = name is null ? default : new WireEnum<T>(Enum.Parse<T>(name));
        return name is not null;
    }
}
