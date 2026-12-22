using Expim.Domain;
using Expim.Domain.Catalog;

namespace Expim.Application.Catalog;

public interface IProductCatalog
{
    // Changes made to the returned product are stored by SaveAsync
    Task<Product?> FindAsync(ProductId productId, CancellationToken cancellationToken);

    Task SaveAsync(CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<ProductId, Product>> ReadAllAsync(CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<string, ProductId>> ReadProductIdsBySkuAsync(Marketplace marketplace, CancellationToken cancellationToken);
}
