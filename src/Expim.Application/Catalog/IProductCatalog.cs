using Expim.Domain;
using Expim.Domain.Catalog;

namespace Expim.Application.Catalog;

public interface IProductCatalog
{
    // Changes made to the returned product are stored by TrySaveAsync
    Task<Product?> FindAsync(ProductId productId, CancellationToken cancellationToken);

    // False means that someone has changed the same product in the meantime
    Task<bool> TrySaveAsync(CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<ProductId, Product>> ReadAllAsync(CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<string, ProductId>> ReadProductIdsBySkuAsync(Marketplace marketplace, CancellationToken cancellationToken);
}
