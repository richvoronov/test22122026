using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Expim.Infrastructure.Storage;

// Lets `dotnet ef` build the model without starting the web host and seeding a database
internal sealed class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<ExpimDbContext>
{
    public ExpimDbContext CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<ExpimDbContext>().UseSqlite("Data Source=design.db").Options);
}
