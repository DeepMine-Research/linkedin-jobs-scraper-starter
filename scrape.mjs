import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const ACTOR_ID = '0IXbIKrdAJaQ1rQVM'; // https://apify.com/deepmine/linkedin-jobs-search

function readToken() {
  const env = join(import.meta.dirname, '.env');
  if (!process.env.APIFY_TOKEN && existsSync(env)) process.loadEnvFile(env);
  const token = process.env.APIFY_TOKEN?.trim();
  if (!token) throw new Error('Set APIFY_TOKEN in .env or your environment.');
  return token;
}

async function runActor(actorId, payload, token) {
  const endpoint = 'https://api.apify.com/v2/acts/' + actorId + '/run-sync-get-dataset-items';
  const response = await fetch(endpoint + '?timeout=240', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(260_000),
    redirect: 'error',
  });
  if (!response.ok) {
    throw new Error('Apify returned HTTP ' + response.status + '. Check your token and Apify Console.');
  }
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.some(row => !row || typeof row !== 'object' || Array.isArray(row))) {
    throw new Error('Unexpected dataset format. Check Apify Console before retrying.');
  }
  return rows;
}

function csvCell(value) {
  let text = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
  // Keep text such as international phone numbers out of spreadsheet formulas.
  if (typeof value === 'string' && /^\s*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

function save(rows) {
  const output = join(import.meta.dirname, 'output');
  mkdirSync(output, { recursive: true });
  writeFileSync(join(output, 'jobs.json'), JSON.stringify(rows, null, 2) + '\n');

  const fields = [...new Set(rows.flatMap(Object.keys))];
  const lines = fields.length ? [fields.map(csvCell).join(',')] : [];
  for (const row of rows) {
    lines.push(fields.map(key => csvCell(Object.hasOwn(row, key) ? row[key] : null)).join(','));
  }
  writeFileSync(join(output, 'jobs.csv'), lines.length ? lines.join('\r\n') + '\r\n' : '');
  console.log('Saved', rows.length, 'rows to', output);
}

async function main() {
  const { values } = parseArgs({
    options: {
      query: { type: 'string', default: 'data engineer' },
      location: { type: 'string', default: 'United States' },
      limit: { type: 'string', default: '5' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log('Find public LinkedIn jobs posted in the past week.\nnode scrape.mjs [--query TEXT] [--location TEXT] [--limit 1-100]');
    return;
  }
  const query = values.query.trim();
  const location = values.location.trim();
  const limit = Number(values.limit);
  if (!query || !location || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error('Provide a query, a location and a limit from 1 to 100.');
  }
  const token = readToken();
  const payload = { keywords: query, location, postedWithin: 'pastWeek', maxResults: limit };
  save(await runActor(ACTOR_ID, payload, token));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
