using Expim.Application.Catalog;
using Expim.Domain;
using Expim.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal sealed class ProductCatalog(ExpimDbContext db) : IProductCatalog
{
    public Task<Product?> FindAsync(int productId, CancellationToken cancellationToken) =>
        db.Products.Include(product => product.Costs)
            .SingleOrDefaultAsync(product => product.Id == productId, cancellationToken);

    public Task SaveAsync(CancellationToken cancellationToken) => db.SaveChangesAsync(cancellationToken);

    public async Task<IReadOnlyDictionary<int, Product>> ReadAllAsync(CancellationToken cancellationToken) =>
        await db.Products.AsNoTracking().Include(product => product.Costs)
            .ToDictionaryAsync(product => product.Id, cancellationToken);

    public async Task<IReadOnlyDictionary<string, int>> ReadProductIdsBySkuAsync(
        Marketplace marketplace, CancellationToken cancellationToken) =>
        await db.Listings
            .Where(listing => listing.Marketplace == marketplace)
            .ToDictionaryAsync(listing => listing.ExternalSku, listing => listing.ProductId, cancellationToken);
}
