using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Expim.Infrastructure.Storage.Migrations;

/// <inheritdoc />
public partial class _20261222191658_FifoCosting : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "ProductCosts");

        migrationBuilder.CreateTable(
            name: "Receipts",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                RequestId = table.Column<Guid>(type: "TEXT", nullable: false),
                ProductId = table.Column<int>(type: "INTEGER", nullable: false),
                Date = table.Column<DateOnly>(type: "TEXT", nullable: false),
                Quantity = table.Column<int>(type: "INTEGER", nullable: false),
                UnitCostKopecks = table.Column<long>(type: "INTEGER", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Receipts", x => x.Id);
                table.ForeignKey(
                    name: "FK_Receipts_Products_ProductId",
                    column: x => x.ProductId,
                    principalTable: "Products",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "CostAllocations",
            columns: table => new
            {
                OperationId = table.Column<long>(type: "INTEGER", nullable: false),
                ReceiptId = table.Column<int>(type: "INTEGER", nullable: false),
                Quantity = table.Column<int>(type: "INTEGER", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_CostAllocations", x => new { x.OperationId, x.ReceiptId });
                table.ForeignKey(
                    name: "FK_CostAllocations_Operations_OperationId",
                    column: x => x.OperationId,
                    principalTable: "Operations",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_CostAllocations_Receipts_ReceiptId",
                    column: x => x.ReceiptId,
                    principalTable: "Receipts",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_CostAllocations_ReceiptId",
            table: "CostAllocations",
            column: "ReceiptId");

        migrationBuilder.CreateIndex(
            name: "IX_Receipts_ProductId_Date",
            table: "Receipts",
            columns: new[] { "ProductId", "Date" });

        migrationBuilder.CreateIndex(
            name: "IX_Receipts_RequestId",
            table: "Receipts",
            column: "RequestId",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "CostAllocations");

        migrationBuilder.DropTable(
            name: "Receipts");

        migrationBuilder.CreateTable(
            name: "ProductCosts",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                EffectiveFrom = table.Column<DateOnly>(type: "TEXT", nullable: false),
                ProductId = table.Column<int>(type: "INTEGER", nullable: false),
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
            name: "IX_ProductCosts_ProductId_EffectiveFrom",
            table: "ProductCosts",
            columns: new[] { "ProductId", "EffectiveFrom" },
            unique: true);
    }
}
