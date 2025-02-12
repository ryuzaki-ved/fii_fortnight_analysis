
import json
import matplotlib.pyplot as plt
import os
from datetime import datetime

# Load the parsed JSON data
json_path = "cdsl_parsed_tables_2025.json"
with open(json_path, "r", encoding="utf-8") as f:
    data = json.load(f)


# Helper to extract equity INR Cr values for each month, excluding 'Total' and 'Grand Total'
month_equity = {}
for month, tables in data.items():
    for table in tables:
        for i, row in enumerate(table):
            if isinstance(row, list) and "Equity" in row:
                header = row
                try:
                    equity_idx = header.index("Equity")
                except ValueError:
                    continue
                equity_values = []
                for data_row in table[i+1:]:
                    if (
                        isinstance(data_row, list)
                        and len(data_row) > equity_idx
                        and data_row[1].strip().lower() not in ["total", "grand total"]
                    ):
                        sector = data_row[1] if len(data_row) > 1 else "Unknown"
                        value = data_row[equity_idx]
                        try:
                            value_num = float(str(value).replace(",", "").replace("-", "0"))
                        except Exception:
                            value_num = 0
                        equity_values.append((sector, value_num))
                month_equity[month] = equity_values
                break
        if month in month_equity:
            break


# Visualize: For each month, plot top 5 sectors by equity value (excluding totals)
for month, eq_list in month_equity.items():
    eq_list_sorted = sorted(eq_list, key=lambda x: x[1], reverse=True)[:5]
    sectors = [x[0] for x in eq_list_sorted]
    values = [x[1] for x in eq_list_sorted]
    plt.figure(figsize=(8,4))
    plt.bar(sectors, values, color='skyblue')
    plt.title(f"Top 5 Equity Sectors ({month}) [INR Cr]")
    plt.ylabel("INR Crore")
    plt.xticks(rotation=30, ha='right')
    plt.tight_layout()
    plt.show()

# Calculate month-on-month difference for each sector
import collections
months_sorted = sorted(month_equity.keys(), key=lambda x: (
    datetime.strptime(x.split()[0], "%B"), int(x.split()[1])
))
sector_months = collections.defaultdict(list)
for month in months_sorted:
    for sector, value in month_equity[month]:
        sector_months[sector].append((month, value))

# For each sector, calculate difference between months
sector_diffs = collections.defaultdict(list)
for sector, vals in sector_months.items():
    for i in range(1, len(vals)):
        prev_month, prev_val = vals[i-1]
        curr_month, curr_val = vals[i]
        diff = curr_val - prev_val
        sector_diffs[curr_month].append((sector, diff))

# Visualize: For each month, show top 10 sectors by investment change
for month in months_sorted[1:]:
    diffs = sector_diffs[month]
    diffs_sorted = sorted(diffs, key=lambda x: x[1], reverse=True)[:10]
    sectors = [x[0] for x in diffs_sorted]
    values = [x[1] for x in diffs_sorted]
    plt.figure(figsize=(10,5))
    plt.bar(sectors, values, color='orange')
    plt.title(f"Top 10 Sectors by Investment Change ({month}) [INR Cr]")
    plt.ylabel("Change in INR Crore (Current - Previous Month)")
    plt.xticks(rotation=30, ha='right')
    plt.tight_layout()
    plt.show()
