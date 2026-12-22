-- Структура базы. Собрана миграциями EF Core из src/Expim.Infrastructure/Storage/Migrations.
-- Суммы хранятся в целых копейках: SQLite складывает их точно.

CREATE TABLE "Products" (
    "Id" INTEGER NOT NULL CONSTRAINT "PK_Products" PRIMARY KEY AUTOINCREMENT,
    "Sku" TEXT NOT NULL,
    "Name" TEXT NOT NULL,
    "Category" TEXT NOT NULL
);

CREATE UNIQUE INDEX "IX_Products_Sku" ON "Products" ("Sku");

CREATE TABLE "Listings" (
    "Id" INTEGER NOT NULL CONSTRAINT "PK_Listings" PRIMARY KEY AUTOINCREMENT,
    "ProductId" INTEGER NOT NULL,
    "Marketplace" TEXT NOT NULL,
    "ExternalSku" TEXT NOT NULL,
    CONSTRAINT "FK_Listings_Products_ProductId" FOREIGN KEY ("ProductId") REFERENCES "Products" ("Id") ON DELETE CASCADE
);

CREATE UNIQUE INDEX "IX_Listings_Marketplace_ExternalSku" ON "Listings" ("Marketplace", "ExternalSku");

CREATE INDEX "IX_Listings_ProductId" ON "Listings" ("ProductId");

CREATE TABLE "Receipts" (
    "Id" INTEGER NOT NULL CONSTRAINT "PK_Receipts" PRIMARY KEY AUTOINCREMENT,
    "RequestId" TEXT NOT NULL,
    "ProductId" INTEGER NOT NULL,
    "Date" TEXT NOT NULL,
    "Quantity" INTEGER NOT NULL,
    "UnitCostKopecks" INTEGER NOT NULL,
    CONSTRAINT "FK_Receipts_Products_ProductId" FOREIGN KEY ("ProductId") REFERENCES "Products" ("Id") ON DELETE RESTRICT
);

CREATE INDEX "IX_Receipts_ProductId_Date" ON "Receipts" ("ProductId", "Date");

CREATE UNIQUE INDEX "IX_Receipts_RequestId" ON "Receipts" ("RequestId");

CREATE TABLE "Operations" (
    "Id" INTEGER NOT NULL CONSTRAINT "PK_Operations" PRIMARY KEY AUTOINCREMENT,
    "Marketplace" TEXT NOT NULL,
    "ExternalId" TEXT NOT NULL,
    "ProductId" INTEGER NOT NULL,
    "Kind" TEXT NOT NULL,
    "Date" TEXT NOT NULL,
    "Quantity" INTEGER NOT NULL,
    "AmountKopecks" INTEGER NOT NULL,
    "CommissionKopecks" INTEGER NOT NULL,
    "LogisticsKopecks" INTEGER NOT NULL,
    CONSTRAINT "FK_Operations_Products_ProductId" FOREIGN KEY ("ProductId") REFERENCES "Products" ("Id") ON DELETE RESTRICT
);

CREATE INDEX "IX_Operations_Date" ON "Operations" ("Date");

CREATE UNIQUE INDEX "IX_Operations_Marketplace_ExternalId_ProductId_Kind" ON "Operations" ("Marketplace", "ExternalId", "ProductId", "Kind");

CREATE INDEX "IX_Operations_ProductId" ON "Operations" ("ProductId");

CREATE TABLE "CostAllocations" (
    "OperationId" INTEGER NOT NULL,
    "ReceiptId" INTEGER NOT NULL,
    "Quantity" INTEGER NOT NULL,
    CONSTRAINT "PK_CostAllocations" PRIMARY KEY ("OperationId", "ReceiptId"),
    CONSTRAINT "FK_CostAllocations_Operations_OperationId" FOREIGN KEY ("OperationId") REFERENCES "Operations" ("Id") ON DELETE CASCADE,
    CONSTRAINT "FK_CostAllocations_Receipts_ReceiptId" FOREIGN KEY ("ReceiptId") REFERENCES "Receipts" ("Id") ON DELETE RESTRICT
);

CREATE INDEX "IX_CostAllocations_ReceiptId" ON "CostAllocations" ("ReceiptId");

CREATE TABLE "Imports" (
    "Id" INTEGER NOT NULL CONSTRAINT "PK_Imports" PRIMARY KEY AUTOINCREMENT,
    "ImportedAtUtc" TEXT NOT NULL,
    "Marketplace" TEXT NOT NULL,
    "FileName" TEXT NOT NULL,
    "Added" INTEGER NOT NULL,
    "Updated" INTEGER NOT NULL,
    "Unchanged" INTEGER NOT NULL,
    "Rejected" INTEGER NOT NULL
);

