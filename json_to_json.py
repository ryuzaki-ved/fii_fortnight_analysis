import json
from bs4 import BeautifulSoup
import pandas as pd

# Load the saved HTML JSON response
with open("cdsl_data_july31_2025.json", "r", encoding="utf-8") as f:
    data = json.load(f)

html_content = data["content"]

# Parse with BeautifulSoup
soup = BeautifulSoup(html_content, "html.parser")

# Find all tables
tables = soup.find_all("table")

# We'll store parsed tables here
parsed_tables = []

# Process each table
for table in tables:
    headers = []
    rows_data = []

    # Find rows
    rows = table.find_all("tr")

    for i, row in enumerate(rows):
        cells = row.find_all(["th", "td"])
        cell_values = [cell.get_text(strip=True) for cell in cells]

        if not cell_values:
            continue

        # Treat first non-empty row as header (if it contains text)
        if i == 0 and all(cell_values):
            headers = cell_values
        else:
            if headers and len(cell_values) == len(headers):
                row_dict = dict(zip(headers, cell_values))
                rows_data.append(row_dict)
            else:
                rows_data.append(cell_values)  # fallback as list if headers don't align

    if rows_data:
        parsed_tables.append(rows_data)

# Save the parsed tables to JSON
with open("cdsl_parsed_tables.json", "w", encoding="utf-8") as f:
    json.dump(parsed_tables, f, ensure_ascii=False, indent=4)

print("Extracted table data saved to cdsl_parsed_tables.json")
