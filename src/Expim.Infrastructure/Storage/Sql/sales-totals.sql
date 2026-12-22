-- Основа финансового отчёта: выручка, удержания и себестоимость по FIFO
-- в разрезе «товар × площадка × день × вид операции».
-- Списания партий сворачиваются до соединения, иначе продажа из двух партий посчиталась бы дважды.
WITH OperationCosts AS (
    SELECT
        allocation.OperationId,
        SUM(allocation.Quantity) AS Units,
        SUM(allocation.Quantity * receipt.UnitCostKopecks) AS Cost
    FROM CostAllocations AS allocation
    JOIN Receipts AS receipt ON receipt.Id = allocation.ReceiptId
    GROUP BY allocation.OperationId
)
SELECT
    operation.ProductId,
    operation.Marketplace,
    operation.Date,
    operation.Kind,
    SUM(operation.Quantity) AS Quantity,
    SUM(operation.AmountKopecks) AS Amount,
    SUM(operation.CommissionKopecks) AS Commission,
    SUM(operation.LogisticsKopecks) AS Logistics,
    SUM(COALESCE(cost.Cost, 0)) AS Cost,
    SUM(ABS(COALESCE(cost.Units, 0))) AS CostedUnits
FROM Operations AS operation
LEFT JOIN OperationCosts AS cost ON cost.OperationId = operation.Id
WHERE operation.Date BETWEEN @from AND @to
  AND (@marketplace IS NULL OR operation.Marketplace = @marketplace)
GROUP BY operation.ProductId, operation.Marketplace, operation.Date, operation.Kind
