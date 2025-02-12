
import json
import requests
from bs4 import BeautifulSoup
from datetime import datetime

def get_fortnight_dates(year, month):
    # Returns list of dates for 15th and last day of month
    from calendar import monthrange
    last_day = monthrange(year, month)[1]
    return [last_day]

def fetch_and_parse(year):
    all_months_data = {}
    headers = {
        "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "accept-encoding": "gzip, deflate, br, zstd",
        "accept-language": "en-US,en;q=0.5",
        "cache-control": "max-age=0",
        "referer": "https://www.cdslindia.com/Publications/ForeignPortInvestor.html",
        "sec-ch-ua": '"Not;A=Brand";v="99", "Brave";v="139", "Chromium";v="139"',
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": '"Windows"',
        "sec-fetch-dest": "document",
        "sec-fetch-mode": "navigate",
        "sec-fetch-site": "same-origin",
        "sec-fetch-user": "?1",
        "sec-gpc": "1",
        "upgrade-insecure-requests": "1",
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36"
    }
    months = ["January", "February", "March", "April", "May", "June", "July"]    # , "August", "September", "October", "November", "December"
    for m_idx, month in enumerate(months, 1):
        dates = get_fortnight_dates(year, m_idx)
        for day in dates:
            # For months before May, the URL has an extra comma and space before the year
            if m_idx < 5:
                url = f"https://www.cdslindia.com/publications/FII/FortnightlySecWisePages/{month}%20{day},%20{year}.html"
            else:
                url = f"https://www.cdslindia.com/publications/FII/FortnightlySecWisePages/{month}%20{day},{year}.html"
            try:
                resp = requests.get(url, headers=headers, timeout=15)
                if resp.status_code == 200:
                    soup = BeautifulSoup(resp.text, "html.parser")
                    tables = soup.find_all("table")
                    parsed_tables = []
                    for table in tables:
                        headers_row = []
                        rows_data = []
                        rows = table.find_all("tr")
                        for i, row in enumerate(rows):
                            cells = row.find_all(["th", "td"])
                            cell_values = [cell.get_text(strip=True) for cell in cells]
                            if not cell_values:
                                continue
                            if i == 0 and all(cell_values):
                                headers_row = cell_values
                            else:
                                if headers_row and len(cell_values) == len(headers_row):
                                    row_dict = dict(zip(headers_row, cell_values))
                                    rows_data.append(row_dict)
                                else:
                                    rows_data.append(cell_values)
                        if rows_data:
                            parsed_tables.append(rows_data)
                    if parsed_tables:
                        all_months_data[f"{month} {day}"] = parsed_tables
                else:
                    print(f"Failed to fetch {url}: {resp.status_code}")
            except Exception as e:
                print(f"Error fetching {url}: {e}")
    return all_months_data

if __name__ == "__main__":
    year = datetime.now().year
    parsed_data = fetch_and_parse(year)
    with open(f"cdsl_parsed_tables_{year}.json", "w", encoding="utf-8") as f:
        json.dump(parsed_data, f, ensure_ascii=False, indent=4)
    print(f"Extracted table data for all months saved to cdsl_parsed_tables_{year}.json")
