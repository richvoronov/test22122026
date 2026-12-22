using Expim.Domain;
using Expim.Domain.Catalog;

namespace Expim.Application.Catalog;

public interface IProductCatalog
{
    // Changes made to the returned product are stored by SaveAsync
    Task<Product?> FindAsync(int productId, CancellationToken cancellationToken);

    Task SaveAsync(CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<int, Product>> ReadAllAsync(CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<string, int>> ReadProductIdsBySkuAsync(Marketplace marketplace, CancellationToken cancellationToken);
}
