using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Expim.Infrastructure.Storage;

internal static class DbContextSaving
{
    private const int SqliteConstraint = 19;

    // False means that a concurrent request has already stored the same row
    public static async Task<bool> TrySaveChangesAsync(this DbContext db, CancellationToken cancellationToken)
    {
        try
        {
            await db.SaveChangesAsync(cancellationToken);
            return true;
        }
        catch (DbUpdateException exception) when (exception.InnerException is SqliteException { SqliteErrorCode: SqliteConstraint })
        {
            return false;
        }
    }
}
