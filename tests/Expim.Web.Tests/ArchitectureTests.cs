using System.Reflection;
using System.Runtime.CompilerServices;
using Expim.Application.Sales;
using Expim.Domain;
using Expim.Domain.Catalog;
using Expim.Domain.Inventory;
using Expim.Domain.Sales;
using Expim.Infrastructure.Storage;

namespace Expim.Web.Tests;

public sealed class ArchitectureTests
{
    private const BindingFlags Declared =
        BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly;

    private static readonly Assembly Domain = typeof(Product).Assembly;
    private static readonly Assembly Application = typeof(ImportReportUseCase).Assembly;
    private static readonly Assembly Infrastructure = typeof(ExpimDbContext).Assembly;
    private static readonly Assembly Web = typeof(Program).Assembly;

    [Fact]
    public void Domain_depends_only_on_the_base_library() =>
        Assert.All(References(Domain), name => Assert.Contains(name, (string[])["System.Runtime", "System.Collections", "System.Linq"]));

    [Fact]
    public void Application_depends_only_on_the_domain() =>
        Assert.All(References(Application), name => Assert.Contains(
            name, (string[])["System.Runtime", "System.Collections", "System.Linq", "Expim.Domain"]));

    [Fact]
    public void Infrastructure_does_not_know_about_the_web() =>
        Assert.DoesNotContain(References(Infrastructure), name => name == "Expim.Web" || name.StartsWith("Microsoft.AspNetCore", StringComparison.Ordinal));

    [Fact]
    public void Web_does_not_touch_the_storage_or_the_report_parser()
    {
        Assert.DoesNotContain(References(Web), name =>
            name == "CsvHelper"
            || name.StartsWith("Microsoft.EntityFrameworkCore", StringComparison.Ordinal)
            || name.StartsWith("Microsoft.Data", StringComparison.Ordinal));
        Assert.DoesNotContain(TypesIn(Web, "Expim.Web.Api").SelectMany(UsedTypes), type => type.Assembly == Infrastructure);
    }

    [Theory]
    [InlineData("Expim.Domain", "Expim.Domain.Catalog", "Expim.Domain.Inventory", "Expim.Domain.Sales", "Expim.Domain.Analytics")]
    [InlineData("Expim.Domain", "Expim.Domain.Inventory", "Expim.Domain.Catalog", "Expim.Domain.Sales", "Expim.Domain.Analytics")]
    [InlineData("Expim.Domain", "Expim.Domain.Sales", "Expim.Domain.Catalog", "Expim.Domain.Inventory", "Expim.Domain.Analytics")]
    [InlineData("Expim.Application", "Expim.Application.Catalog", "Expim.Application.Inventory", "Expim.Application.Sales", "Expim.Application.Analytics", "Expim.Domain.Sales", "Expim.Domain.Analytics")]
    [InlineData("Expim.Application", "Expim.Application.Inventory", "Expim.Application.Sales", "Expim.Application.Analytics", "Expim.Domain.Sales", "Expim.Domain.Analytics")]
    [InlineData("Expim.Application", "Expim.Application.Sales", "Expim.Application.Analytics", "Expim.Domain.Analytics")]
    public void Context_does_not_depend_on_its_consumers(string assembly, string context, params string[] forbidden)
    {
        var types = TypesIn(assembly == "Expim.Domain" ? Domain : Application, context).ToList();

        Assert.NotEmpty(types);
        Assert.All(types, type => Assert.DoesNotContain(UsedTypes(type), used => forbidden.Contains(used.Namespace)));
    }

    [Fact]
    public void Domain_state_changes_only_through_methods() =>
        Assert.All(
            Domain.GetExportedTypes().SelectMany(type => type.GetProperties(Declared)),
            property => Assert.False(HasPublicSetter(property), $"{property.DeclaringType}.{property.Name}"));

    [Theory]
    [InlineData(typeof(Product))]
    [InlineData(typeof(Listing))]
    [InlineData(typeof(Receipt))]
    [InlineData(typeof(UnitCost))]
    [InlineData(typeof(Money))]
    [InlineData(typeof(OperationKey))]
    [InlineData(typeof(MarketplaceOperation))]
    public void Types_with_invariants_have_no_public_constructor(Type type) => Assert.Empty(type.GetConstructors());

    private static IEnumerable<string> References(Assembly assembly) => assembly.GetReferencedAssemblies().Select(name => name.Name!);

    // Lambdas and async methods live in nested types of the same namespace
    private static IEnumerable<Type> TypesIn(Assembly assembly, string context) =>
        assembly.GetTypes().Where(type => type.Namespace == context);

    private static bool HasPublicSetter(PropertyInfo property) =>
        property.SetMethod is { IsPublic: true } setter
        && !setter.ReturnParameter.GetRequiredCustomModifiers().Contains(typeof(IsExternalInit));

    private static IEnumerable<Type> UsedTypes(Type type)
    {
        var methods = type.GetMethods(Declared).Cast<MethodBase>().Concat(type.GetConstructors(Declared)).ToList();
        return type.GetFields(Declared).Select(field => field.FieldType)
            .Concat(type.GetProperties(Declared).Select(property => property.PropertyType))
            .Concat(methods.SelectMany(method => method.GetParameters()).Select(parameter => parameter.ParameterType))
            .Concat(methods.OfType<MethodInfo>().Select(method => method.ReturnType))
            .Concat(methods.SelectMany(method => method.GetMethodBody()?.LocalVariables ?? []).Select(variable => variable.LocalType))
            .SelectMany(Unwrap);
    }

    private static IEnumerable<Type> Unwrap(Type type) =>
        type.HasElementType ? Unwrap(type.GetElementType()!)
        : type.IsGenericType ? type.GetGenericArguments().SelectMany(Unwrap).Append(type)
        : [type];
}
