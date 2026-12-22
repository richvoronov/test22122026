using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Expim.Infrastructure.Storage.Migrations;

/// <inheritdoc />
public partial class _20261222171911_Initial : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Imports",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                ImportedAtUtc = table.Column<DateTime>(type: "TEXT", nullable: false),
                Marketplace = table.Column<string>(type: "TEXT", nullable: false),
                FileName = table.Column<string>(type: "TEXT", nullable: false),
                Added = table.Column<int>(type: "INTEGER", nullable: false),
                Updated = table.Column<int>(type: "INTEGER", nullable: false),
                Unchanged = table.Column<int>(type: "INTEGER", nullable: false),
                Rejected = table.Column<int>(type: "INTEGER", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Imports", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Products",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Sku = table.Column<string>(type: "TEXT", nullable: false),
                Name = table.Column<string>(type: "TEXT", nullable: false),
                Category = table.Column<string>(type: "TEXT", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Products", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Listings",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                ProductId = table.Column<int>(type: "INTEGER", nullable: false),
                Marketplace = table.Column<string>(type: "TEXT", nullable: false),
                ExternalSku = table.Column<string>(type: "TEXT", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Listings", x => x.Id);
                table.ForeignKey(
                    name: "FK_Listings_Products_ProductId",
                    column: x => x.ProductId,
                    principalTable: "Products",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Operations",
            columns: table => new
            {
                Id = table.Column<long>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Marketplace = table.Column<string>(type: "TEXT", nullable: false),
                ExternalId = table.Column<string>(type: "TEXT", nullable: false),
                ProductId = table.Column<int>(type: "INTEGER", nullable: false),
                Kind = table.Column<string>(type: "TEXT", nullable: false),
                Date = table.Column<DateOnly>(type: "TEXT", nullable: false),
                Quantity = table.Column<int>(type: "INTEGER", nullable: false),
                AmountKopecks = table.Column<long>(type: "INTEGER", nullable: false),
                CommissionKopecks = table.Column<long>(type: "INTEGER", nullable: false),
                LogisticsKopecks = table.Column<long>(type: "INTEGER", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Operations", x => x.Id);
                table.ForeignKey(
                    name: "FK_Operations_Products_ProductId",
                    column: x => x.ProductId,
                    principalTable: "Products",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "ProductCosts",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                ProductId = table.Column<int>(type: "INTEGER", nullable: false),
                EffectiveFrom = table.Column<DateOnly>(type: "TEXT", nullable: false),
                UnitCostKopecks = table.Column<long>(type: "INTEGER", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ProductCosts", x => x.Id);
                table.ForeignKey(
                    name: "FK_ProductCosts_Products_ProductId",
                    column: x => x.ProductId,
                    principalTable: "Products",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Listings_Marketplace_ExternalSku",
            table: "Listings",
            columns: new[] { "Marketplace", "ExternalSku" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Listings_ProductId",
            table: "Listings",
            column: "ProductId");

        migrationBuilder.CreateIndex(
            name: "IX_Operations_Date",
            table: "Operations",
            column: "Date");

        migrationBuilder.CreateIndex(
            name: "IX_Operations_Marketplace_ExternalId_ProductId_Kind",
            table: "Operations",
            columns: new[] { "Marketplace", "ExternalId", "ProductId", "Kind" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Operations_ProductId",
            table: "Operations",
            column: "ProductId");

        migrationBuilder.CreateIndex(
            name: "IX_ProductCosts_ProductId_EffectiveFrom",
            table: "ProductCosts",
            columns: new[] { "ProductId", "EffectiveFrom" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Products_Sku",
            table: "Products",
            column: "Sku",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Imports");

        migrationBuilder.DropTable(
            name: "Listings");

        migrationBuilder.DropTable(
            name: "Operations");

        migrationBuilder.DropTable(
            name: "ProductCosts");

        migrationBuilder.DropTable(
            name: "Products");
    }
}
