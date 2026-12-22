using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal sealed class ProductCatalog(ExpimDbContext db) : IProductCatalog
{
    public Task<Product?> FindAsync(ProductId productId, CancellationToken cancellationToken) =>
        db.Products.Include(product => product.Costs)
            .SingleOrDefaultAsync(product => product.Id == productId, cancellationToken);

    public Task<bool> TrySaveAsync(CancellationToken cancellationToken) => db.TrySaveChangesAsync(cancellationToken);

    public async Task<IReadOnlyDictionary<ProductId, Product>> ReadAllAsync(CancellationToken cancellationToken) =>
        await db.Products.AsNoTracking().Include(product => product.Costs)
            .ToDictionaryAsync(product => product.Id, cancellationToken);

    public async Task<IReadOnlyDictionary<string, ProductId>> ReadProductIdsBySkuAsync(
        Marketplace marketplace, CancellationToken cancellationToken) =>
        await db.Products
            .SelectMany(product => product.Listings, (product, listing) => new { product.Id, listing.Marketplace, listing.ExternalSku })
            .Where(listing => listing.Marketplace == marketplace)
            .ToDictionaryAsync(listing => listing.ExternalSku, listing => listing.Id, cancellationToken);
}
