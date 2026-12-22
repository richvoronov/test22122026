using Expim.Domain;
using Expim.Domain.Catalog;

namespace Expim.Application.Catalog;

public interface IProductCatalog
{
    Task<bool> ContainsAsync(ProductId productId, CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<ProductId, Product>> ReadAllAsync(CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<string, ProductId>> ReadProductIdsBySkuAsync(Marketplace marketplace, CancellationToken cancellationToken);
}
