"""Find public LinkedIn jobs posted in the past week."""

import argparse
import csv
import json
import os
import sys
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
ACTOR_ID = "0IXbIKrdAJaQ1rQVM"  # https://apify.com/deepmine/linkedin-jobs-search


def read_token():
    token = os.getenv("APIFY_TOKEN", "").strip()
    env = ROOT / ".env"
    if not token and env.is_file():
        for line in env.read_text(encoding="utf-8").splitlines():
            key, _, value = line.partition("=")
            if key.strip() == "APIFY_TOKEN":
                token = value.strip().strip("'\"")
                break
    if not token:
        sys.exit("Set APIFY_TOKEN in .env or your environment.")
    return token


def run_actor(actor_id, payload, token):
    endpoint = f"https://api.apify.com/v2/acts/{actor_id}/run-sync-get-dataset-items"
    request = Request(
        endpoint + "?timeout=240",
        data=json.dumps(payload).encode(),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
    )
    try:
        with urlopen(request, timeout=260) as response:
            rows = json.load(response)
    except HTTPError as error:
        sys.exit(f"Apify returned HTTP {error.code}. Check your token and Apify Console.")
    except (OSError, ValueError):
        sys.exit("Could not read results. Check Apify Console before retrying.")
    if not isinstance(rows, list) or not all(isinstance(row, dict) for row in rows):
        sys.exit("Unexpected dataset format. Check Apify Console before retrying.")
    return rows


def csv_cell(value):
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    # Keep text such as international phone numbers out of spreadsheet formulas.
    if isinstance(value, str) and value.lstrip().startswith(("=", "+", "-", "@")):
        return "'" + value
    return value


def export(rows):
    output = ROOT / "output"
    output.mkdir(exist_ok=True)
    (output / "jobs.json").write_text(
        json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    fields = list(dict.fromkeys(key for row in rows for key in row))
    with (output / "jobs.csv").open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        if fields:
            writer.writerow([csv_cell(key) for key in fields])
            for row in rows:
                writer.writerow([csv_cell(row.get(key)) for key in fields])
    print(f"Saved {len(rows)} rows to {output}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--query", default="data engineer", type=str.strip)
    parser.add_argument("--location", default="United States", type=str.strip)
    parser.add_argument("--limit", type=int, default=5, help="1 to 100 (default 5)")
    args = parser.parse_args()
    if not args.query or not args.location or not 1 <= args.limit <= 100:
        parser.error("Provide a query, a location and a limit from 1 to 100.")
    token = read_token()
    payload = {
        "keywords": args.query,
        "location": args.location,
        "postedWithin": "pastWeek",
        "maxResults": args.limit,
    }
    export(run_actor(ACTOR_ID, payload, token))


if __name__ == "__main__":
    main()
