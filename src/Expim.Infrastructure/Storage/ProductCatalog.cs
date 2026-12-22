using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal sealed class ProductCatalog(ExpimDbContext db) : IProductCatalog
{
    public Task<bool> ContainsAsync(ProductId productId, CancellationToken cancellationToken) =>
        db.Products.AnyAsync(product => product.Id == productId, cancellationToken);

    public async Task<IReadOnlyDictionary<ProductId, Product>> ReadAllAsync(CancellationToken cancellationToken) =>
        await db.Products.AsNoTracking().ToDictionaryAsync(product => product.Id, cancellationToken);

    public async Task<IReadOnlyDictionary<string, ProductId>> ReadProductIdsBySkuAsync(
        Marketplace marketplace, CancellationToken cancellationToken) =>
        await db.Products
            .SelectMany(product => product.Listings, (product, listing) => new { product.Id, listing.Marketplace, listing.ExternalSku })
            .Where(listing => listing.Marketplace == marketplace)
            .ToDictionaryAsync(listing => listing.ExternalSku, listing => listing.Id, cancellationToken);
}
