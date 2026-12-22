-- Остатки по партиям на конец дня: поступило минус списано продажами, плюс возвращено.
SELECT
    receipt.Id AS ReceiptId,
    receipt.ProductId,
    receipt.Date,
    receipt.Quantity,
    receipt.UnitCostKopecks AS UnitCost,
    receipt.Quantity - COALESCE(SUM(allocation.Quantity) FILTER (WHERE operation.Date <= @date), 0) AS Remaining
FROM Receipts AS receipt
LEFT JOIN CostAllocations AS allocation ON allocation.ReceiptId = receipt.Id
LEFT JOIN Operations AS operation ON operation.Id = allocation.OperationId
WHERE receipt.Date <= @date
GROUP BY receipt.Id
