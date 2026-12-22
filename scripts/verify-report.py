"""Независимая сверка: считает прибыль прямо по CSV и сравнивает с ответом API.

Не использует код приложения. Запуск на свежей демо-базе:
    python3 scripts/verify-report.py http://localhost:8080
"""
import csv
import json
import sys
import urllib.request
from decimal import Decimal
from pathlib import Path

DEMO = Path(__file__).parent.parent / "demo"
KINDS = {
    "Доставка покупателю": "sale", "Продажа": "sale", "Возврат": "return",
    "Продвижение": "advertising", "Реклама": "advertising",
    "Размещение": "storage", "Хранение": "storage",
    "Прочие удержания": "otherFees", "Удержание": "otherFees",
}


def kopecks(text):
    return int(Decimal(text.replace(",", ".")) * 100)


def read_rows(catalog):
    skus = {item["externalSku"]: product["sku"] for product in catalog for item in product["listings"]}
    with open(DEMO / "ozon.csv", encoding="utf-8") as file:
        for row in csv.reader(list(file)[1:], delimiter=";"):
            yield "ozon", "-".join(reversed(row[1].split("."))), skus[row[2]], KINDS[row[3]], int(row[4]), *map(kopecks, row[5:8])
    with open(DEMO / "wildberries.csv", encoding="utf-8") as file:
        for row in csv.reader(list(file)[1:]):
            yield "wildberries", row[1], skus[row[2]], KINDS[row[3]], int(row[4]), *map(kopecks, row[5:8])


def main():
    address = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8080"
    with urllib.request.urlopen(f"{address}/api/analytics?days=30") as response:
        report = json.load(response)

    catalog = json.loads((DEMO / "catalog.json").read_text(encoding="utf-8"))
    costs = {product["sku"]: product["costs"] for product in catalog}
    expected = {}
    for marketplace, date, sku, kind, quantity, amount, commission, logistics in read_rows(catalog):
        if not report["from"] <= date <= report["to"]:
            continue
        payout, cost = expected.get((sku, marketplace), (0, 0))
        applicable = [item for item in costs[sku] if item["effectiveFrom"] <= date]
        unit_cost = max(applicable, key=lambda item: item["effectiveFrom"])["unitCostKopecks"] if applicable else 0
        if kind == "sale":
            payout, cost = payout + amount - commission - logistics, cost + quantity * unit_cost
        elif kind == "return":
            payout, cost = payout - amount + commission - logistics, cost - quantity * unit_cost
        else:
            payout -= amount
        expected[sku, marketplace] = (payout, cost)

    failures = 0
    for product in report["products"]:
        for item in product["marketplaces"]:
            payout, cost = expected.pop((product["sku"], item["marketplace"]))
            profit = payout - cost if costs[product["sku"]] else None
            if (payout, profit) != (item["pnl"]["payout"], item["pnl"].get("profit")):
                failures += 1
                print("Расходится:", product["sku"], item["marketplace"], (payout, profit), item["pnl"])
    failures += len(expected)
    total = sum(item["pnl"]["profit"] or 0 for product in report["products"] for item in product["marketplaces"])
    if total != report["totals"]["profit"]:
        failures += 1
        print("Итог не равен сумме товаров:", total, report["totals"]["profit"])

    print(f"{report['from']} – {report['to']}: прибыль {report['totals']['profit'] / 100:.2f} ₽, расхождений {failures}")
    sys.exit(bool(failures))


main()
