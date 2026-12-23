# LinkedIn jobs scraper API without cookies for Python and Node.js

## Switch from Curious Coder in 10 seconds

**From $0.049/1K LinkedIn jobs, all-in, $0 start, no login. 18x cheaper than the most used LinkedIn jobs scraper on Apify.** Change one Actor ID and keep your input:

```diff
- run = client.actor("curious_coder/linkedin-jobs-scraper").call(run_input=run_input)
+ run = client.actor("deepmine/linkedin-jobs-search").call(run_input=run_input)
```

<!-- price-sync: actor=deepmine/linkedin-jobs-search -->
| Price per 1,000 jobs | This Actor | `curious_coder/linkedin-jobs-scraper` | Cheaper |
| --- | ---: | ---: | ---: |
| Free | **$0.055** | $2.00 | 36x |
| Starter | **$0.055** | $1.00 | 18x |
| Scale | **$0.052** | $1.00 | 19x |
| Business | **$0.049** | $1.00 | 20x |
| Start fee | **$0** | $0.00005 per GB of memory | |

USD per 1,000 jobs, Apify Store list prices checked December 22, 2026. The headline is the smallest gap of the four plans, rounded down. Add-ons of the other Actor are left out. You need an Apify account and token to run it.

**Input mapping:** `urls`, `keywords`, `location`, `geoId`, `distance`, `datePosted`, `companyIds`, `scrapeCompany` and `limitPerSource` are read as they are. Job details and company details are in the price. `autoConvertToAiSearch` has no match here and is skipped.

**Ready to import:** [n8n](https://github.com/Preternix/apify-n8n-templates/blob/main/drop-in/n8n/linkedin-jobs.json), [Make](https://github.com/Preternix/apify-n8n-templates/blob/main/drop-in/make/linkedin-jobs.json) and [MCP](https://github.com/Preternix/apify-n8n-templates/blob/main/drop-in/mcp/linkedin-jobs.json) files for this job, the [switch guide](https://preternix.com/switch/linkedin/) on [preternix.com](https://preternix.com), or [all templates](https://preternix.com/templates/).

Search public LinkedIn listings by role and location without LinkedIn cookies or a login. This example finds up to five US data engineering jobs posted in the past week and exports CSV and JSON.

**[Search jobs on Apify](https://apify.com/deepmine/linkedin-jobs-search)** · [Preternix](https://preternix.com) · [MIT license](LICENSE)

<a href="https://apify.com/deepmine/linkedin-jobs-search"><img src="assets/linkedin.png" width="88" alt="LinkedIn crest"></a>

> **Running 100k+ rows a month?** Email [enterprise@preternix.com](mailto:enterprise@preternix.com) for a free 1,000-row side-by-side test and a Business plan cost projection.

## Run your first search

Use Python 3.10+ or Node.js 22+. Both scripts use built-in libraries. You can try the example with available Apify Free plan credits. Check the Actor page for current pricing.

1. Copy [`.env.example`](.env.example) to `.env` in this folder.
2. Paste your [Apify token](https://console.apify.com/account/integrations) after `APIFY_TOKEN=`. Keep this file private.
3. Run **one** of the commands below from this folder.

### Python

```sh
python3 scrape.py --query "data engineer" --location "United States" --limit 5
```

### Node.js

```sh
node scrape.mjs --query "data engineer" --location "United States" --limit 5
```

For a local hiring report, try `--query "nurse" --location "Chicago, Illinois, United States"`. The limit applies to that single search. Both scripts set `postedWithin` to `pastWeek`. Both scripts accept limits from 1 to 100.

## Read the results

Each successful run replaces `output/jobs.csv` and `output/jobs.json`. Use `title`, `company`, `location` and `postedAt` for a weekly hiring report. Keep `jobUrl` as the link back to the listing. Salary and workplace details depend on what the employer publishes.

To track new openings, save the previous export and compare job links across runs.

The JSON file preserves original values. CSV stores nested fields as JSON text and prefixes potential spreadsheet formulas with an apostrophe.

Both scripts call [deepmine/linkedin-jobs-search](https://apify.com/deepmine/linkedin-jobs-search) by permanent Actor ID `0IXbIKrdAJaQ1rQVM`.

If a request times out, check [Apify Console](https://console.apify.com/actors/runs) before starting another run.

## Call it with apify-client

The same Actor from your own Python code, on `apify-client` 2 or 3. `max_total_charge_usd` stops the run at $0.05.

**Python** (`pip install "apify-client>=2.5"`)

```python
import os
from decimal import Decimal

from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])
run = client.actor("0IXbIKrdAJaQ1rQVM").call(  # LinkedIn Jobs Scraper
    run_input={
        "keywords": "data analyst",
        "location": "United States",
        "postedWithin": "past24Hours",
        "maxResults": 10,
    },
    max_total_charge_usd=Decimal("0.05"),
)
if not isinstance(run, dict):  # apify-client 3 returns an object
    run = {"defaultDatasetId": run.default_dataset_id}
for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print(item)
```

## Contact

Web data infrastructure and applied compute systems.

[Preternix](https://preternix.com) · [enterprise@preternix.com](mailto:enterprise@preternix.com)
