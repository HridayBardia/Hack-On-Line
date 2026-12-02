# Search Console automation

## How it fits this site

The site is a static export on Vercel with no server, database or login. So the automation runs in GitHub Actions, and the dashboard is a report on each run's summary page (locally: `data/gsc/report.md`). A web admin page would need a backend and authentication. If this repository is public, so are the run summaries.

| Part | Where |
|---|---|
| Sitemap and robots.txt | `src/app/sitemap.ts`, `src/app/robots.ts` |
| Accurate `lastmod` | `scripts/lastmod.mjs` runs before each build; commit `src/lib/lastmod.json` |
| Submit, inspect, report | `scripts/search-console.mjs` |
| Schedule and secrets | `.github/workflows/search-console.yml` |

Runs after each production deployment, daily, and on demand. The sitemap is submitted only when a URL or date changed, and not while a listed page has an error, `noindex`, a redirect or a different canonical. Inspection is capped at 50 URLs a run (`GSC_MAX_INSPECT`); Google's limit is 2000 a day per property. Rate limits and server errors are retried with growing waits.

States in the report: **discovered** (listed in the sitemap), **crawled, not indexed**, **indexed** (inspection verdict `PASS`). Nothing here guarantees indexing. The Indexing API is not used.

When you add a page, add it to `sitemap.ts` and to `PAGES` in `scripts/lastmod.mjs`.

## Google Cloud setup

An API key (`AIza...`) cannot do this: submitting sitemaps and inspecting URLs need OAuth.

1. Verify `hackon-line.co.in` in Search Console.
2. In Google Cloud, create or pick a project and enable **Google Search Console API**.
3. Configure the OAuth consent screen. Publish the app: while it is in "Testing", refresh tokens expire after 7 days.
4. Create an OAuth client of type **Desktop app**.
5. On your computer, in PowerShell:
   ```
   $env:GSC_CLIENT_ID="..."; $env:GSC_CLIENT_SECRET="..."
   node scripts/search-console.mjs auth
   node scripts/search-console.mjs monitor
   ```
6. In GitHub, Settings, Secrets and variables, Actions: add secrets `GSC_CLIENT_ID`, `GSC_CLIENT_SECRET`, `GSC_REFRESH_TOKEN`. Add the variable `GSC_SITE_URL`: `sc-domain:hackon-line.co.in` for a domain property, or `https://www.hackon-line.co.in/` for a URL-prefix property.

| Variable | Required | Default |
|---|---|---|
| `GSC_CLIENT_ID`, `GSC_CLIENT_SECRET`, `GSC_REFRESH_TOKEN` | Yes | none |
| `GSC_SITE_URL` | No | `sc-domain:hackon-line.co.in` |
| `SITEMAP_URL` | No | `https://www.hackon-line.co.in/sitemap.xml` |
| `GSC_MAX_INSPECT` | No | 50 |

`.env.gsc` and `data/` are ignored by git. Never commit them.
