<a href="https://apify.com/deepmine/linkedin-jobs-search"><img src="assets/linkedin.png" width="88" alt="LinkedIn crest"></a>

# LinkedIn jobs scraper API without cookies for Python and Node.js

Search public LinkedIn listings by role and location without LinkedIn cookies or a login. This example finds up to five US data engineering jobs posted in the past week and exports CSV and JSON.

**[Search jobs on Apify](https://apify.com/deepmine/linkedin-jobs-search)** · [Preternix](https://preternix.com) · [MIT license](LICENSE)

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

## Contact

Web data infrastructure and applied compute systems.

[Preternix](https://preternix.com) · [enterprise@preternix.com](mailto:enterprise@preternix.com)
