using Expim.Application.Storage;
using Microsoft.EntityFrameworkCore;

namespace Expim.Application.Importing;

public sealed class GetImportsUseCase(ExpimDbContext db)
{
    private const int Limit = 10;

    public Task<List<ImportRecord>> ExecuteAsync(CancellationToken cancellationToken) =>
        db.Imports.AsNoTracking().OrderByDescending(item => item.Id).Take(Limit).ToListAsync(cancellationToken);
}
