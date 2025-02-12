import json
from bs4 import BeautifulSoup

# Input and output file paths
input_path = "cdsl_data_july31_2025.json"
output_path = "equity_data.json"

with open(input_path, "r", encoding="utf-8") as f:
    raw = f.read()
    # Find the start of the HTML table
    start = raw.find('<table')
    end = raw.rfind('</table>') + len('</table>')
    html = raw[start:end]

soup = BeautifulSoup(html, "html.parser")
tables = soup.find_all("table")

# The first table is the main sector table
main_table = tables[0]
rows = main_table.find_all("tr")


# Find the header row with 'Sectors', 'Equity', and 'Total'
header_row = None
header_labels = []
date_labels = []
for i, row in enumerate(rows):
    cols = [c.get_text(strip=True) for c in row.find_all("td")]
    # The date labels are in the first header row with colspan
    if not date_labels and any("AUC as on" in c or "Net Investment" in c for c in cols):
        # Only keep the non-empty date labels
        date_labels = [c for c in cols if c]
    # The header row with 'Sectors', 'Equity', and 'Total'
    if "Sectors" in cols and "Equity" in cols and "Total" in cols:
        header_row = cols
        break

if not header_row or not date_labels:
    raise Exception("Header or date labels not found")

# Find indices for Sectors, Equity, Total for each section
sectors_idx = header_row.index("Sectors")
equity_indices = []
total_indices = []
for i, col in enumerate(header_row):
    if col == "Equity":
        equity_indices.append(i)
    if col == "Total":
        total_indices.append(i)

# Use the first 4 date labels for the 4 sections
date_labels = date_labels[:4]

# Extract data rows
extracted = []
for row in rows:
    cols = [c.get_text(strip=True) for c in row.find_all("td")]
    # Skip header and empty rows
    if len(cols) < max(total_indices) + 1 or "Sectors" in cols:
        continue
    sector = cols[sectors_idx]
    entry = {"Sector": sector}
    for sec_num in range(4):
        eq_idx = equity_indices[sec_num]
        tot_idx = total_indices[sec_num]
        date = date_labels[sec_num].replace(",","").replace(" ","") # Clean for key
        entry[f"{date}_Equity"] = cols[eq_idx]
        entry[f"{date}_Total"] = cols[tot_idx]
    extracted.append(entry)

with open(output_path, "w", encoding="utf-8") as f:
    json.dump(extracted, f, indent=2, ensure_ascii=False)

print(f"Equity data saved to {output_path}")
