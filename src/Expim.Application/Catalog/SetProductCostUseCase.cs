using Expim.Application.Storage;
using Expim.Domain;
using Expim.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace Expim.Application.Catalog;

// Until the purchasing module exists a person enters the cost; later a goods receipt will call this
public sealed class SetProductCostUseCase(ExpimDbContext db)
{
    public async Task<Result<ProductCost>> ExecuteAsync(
        int productId, DateOnly effectiveFrom, long unitCostKopecks, CancellationToken cancellationToken)
    {
        var product = await db.Products.Include(item => item.Costs)
            .SingleOrDefaultAsync(item => item.Id == productId, cancellationToken);
        if (product is null)
            return new Failure("Товар не найден", FailureKind.NotFound);

        var cost = product.SetCost(effectiveFrom, unitCostKopecks);
        if (!cost.Failed)
            await db.SaveChangesAsync(cancellationToken);
        return cost;
    }
}
