"""Независимая сверка: считает прибыль и остатки по FIFO прямо из исходных файлов и сравнивает с ответом API.

Не использует код приложения. Запуск на свежей демо-базе:
    python3 scripts/verify-report.py http://localhost:8080
"""
import csv
import json
import sys
import urllib.request
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

KINDS = {
    "Доставка покупателю": "sale", "Продажа": "sale", "Возврат": "return",
    "Продвижение": "fee", "Реклама": "fee", "Размещение": "fee", "Хранение": "fee",
    "Прочие удержания": "fee", "Удержание": "fee",
}


def kopecks(text):
    return int(Decimal(text.replace(",", ".")) * 100)


def load(address, path):
    with urllib.request.urlopen(address + path) as response:
        return json.load(response)


def read_rows(directory, skus):
    for marketplace, delimiter in (("ozon", ";"), ("wildberries", ",")):
        with open(directory / f"{marketplace}.csv", encoding="utf-8") as file:
            for order, row in enumerate(csv.reader(list(file)[1:], delimiter=delimiter)):
                date = "-".join(reversed(row[1].split("."))) if marketplace == "ozon" else row[1]
                amount, commission, logistics = map(kopecks, row[5:8])
                yield {
                    "marketplace": marketplace, "number": row[0], "date": date, "sku": skus[marketplace, row[2]],
                    "kind": KINDS[row[3]], "quantity": int(row[4]), "amount": amount,
                    "deductions": commission + logistics, "commission": commission, "logistics": logistics,
                    "order": (marketplace != "ozon", order),
                }


def add_costs(rows, receipts):
    """Каждая штука — отдельный элемент списка: медленно, зато очевидно верно."""
    units = sorted((r["date"], index, r["unitCostKopecks"]) for index, r in enumerate(receipts) for _ in range(r["quantity"]))
    sold = {}
    moves = [row for row in rows if row["kind"] != "fee"]
    for row in sorted(moves, key=lambda item: (item["date"], item["kind"] == "return", item["order"])):
        key = row["marketplace"], row["number"]
        if row["kind"] == "sale":
            available = [unit for unit in units if unit[0] <= row["date"]][: row["quantity"]]
            for unit in available:
                units.remove(unit)
            sold[key] = available
            row["cost"] = sum(unit[2] for unit in available) if len(available) == row["quantity"] else None
        else:
            returned = [sold[key].pop() for _ in range(min(row["quantity"], len(sold.get(key, []))))]
            units = sorted(units + returned)
            row["cost"] = -sum(unit[2] for unit in returned) if len(returned) == row["quantity"] else None
    return len(units), sum(unit[2] for unit in units)


def main():
    address = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8080"
    dataset = load(address, "/api/about")["demoDataset"]
    directory = Path(__file__).parent.parent / "demo" / dataset
    report = load(address, "/api/analytics?days=30")
    catalog = json.loads((directory / "catalog.json").read_text(encoding="utf-8"))
    skus = {(item["marketplace"], item["externalSku"]): product["sku"] for product in catalog for item in product["listings"]}
    by_product = defaultdict(list)
    for row in read_rows(directory, skus):
        by_product[row["sku"]].append(row)

    failures = []
    total = stock_total = 0
    actual = {product["sku"]: product for product in report["products"]}
    for product in catalog:
        rows = by_product[product["sku"]]
        stock = add_costs(rows, product["receipts"])
        rows = [row for row in rows if report["from"] <= row["date"] <= report["to"]]
        is_known = all(row.get("cost", 0) is not None for row in rows)
        profit = 0
        for row in rows:
            if row["kind"] == "sale":
                profit += row["amount"] - row["deductions"] - (row["cost"] or 0)
            elif row["kind"] == "return":
                profit += row["commission"] - row["amount"] - row["logistics"] - (row["cost"] or 0)
            else:
                profit -= row["amount"]
        expected = (profit if is_known else None, *stock)
        shown = actual[product["sku"]]
        found = (shown["pnl"].get("profit"), shown["stock"]["units"], shown["stock"]["value"])
        if expected != found:
            failures.append(f"{product['sku']}: ожидали {expected}, на экране {found}")
        total += profit if is_known else 0
        stock_total += stock[1]

    if (total, stock_total) != (report["totals"]["profit"], report["stock"]["value"]):
        failures.append(f"итог: ожидали {(total, stock_total)}, на экране {(report['totals']['profit'], report['stock']['value'])}")

    print(*failures, sep="\n")
    print(f"{dataset}, {report['from']} – {report['to']}: прибыль {total / 100:.2f} ₽, остатки {stock_total / 100:.2f} ₽, расхождений {len(failures)}")
    sys.exit(bool(failures))


main()
