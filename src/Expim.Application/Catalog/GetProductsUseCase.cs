namespace Expim.Application.Catalog;

public sealed record ProductOption(int Id, string Sku, string Name);

public sealed class GetProductsUseCase(IProductCatalog catalog)
{
    public async Task<IReadOnlyList<ProductOption>> ExecuteAsync(CancellationToken cancellationToken) =>
        [.. (await catalog.ReadAllAsync(cancellationToken)).Values
            .OrderBy(product => product.Name)
            .Select(product => new ProductOption(product.Id.Value, product.Sku, product.Name))];
}
