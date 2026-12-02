// Google Search Console automation. No dependencies.
//   node scripts/search-console.mjs auth      one-time sign-in, saves a refresh token to .env.gsc
//   node scripts/search-console.mjs monitor   checks pages, submits a changed sitemap, inspects URLs, writes a report
//   node scripts/search-console.mjs submit    same, but submits the sitemap even if unchanged
// It never uses the Indexing API and never requests indexing of single pages.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";

if (existsSync(".env.gsc")) process.loadEnvFile(".env.gsc");
const env = process.env;
const SITEMAP_URL = env.SITEMAP_URL || "https://www.hackon-line.co.in/sitemap.xml";
const SITE = env.GSC_SITE_URL || "sc-domain:hackon-line.co.in";
const MAX_INSPECT = Number(env.GSC_MAX_INSPECT || 50); // Google allows 2000 a day for each property
const PAUSE_MS = 250;
const DIR = "data/gsc";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const log = (message) => console.log(`${new Date().toISOString()} ${message}`);

function need(name) {
  if (!env[name]) throw new Error(`Missing environment variable ${name} (see docs/seo/SEARCH_CONSOLE_AUTOMATION.md)`);
  return env[name];
}

/** fetch with a time limit, and retries with growing waits for rate limits and server errors */
async function request(url, options = {}, attempts = 5) {
  for (let attempt = 1; ; attempt++) {
    let response, failure;
    try {
      response = await fetch(url, { ...options, signal: AbortSignal.timeout(30_000) });
    } catch (error) {
      failure = error;
    }
    const retry = failure || response.status === 429 || response.status >= 500;
    if (!retry) return response;
    if (attempt >= attempts) {
      if (failure) throw failure;
      return response;
    }
    const wait = Number(response?.headers.get("retry-after")) * 1000 || 1000 * 2 ** attempt;
    log(`retry ${attempt} for ${url.split("?")[0]} in ${wait} ms (${failure?.message ?? response.status})`);
    await sleep(wait);
  }
}

async function tokenRequest(fields) {
  const response = await request("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams(fields) });
  const body = await response.json();
  if (!response.ok) throw new Error(`Google sign-in failed: ${body.error} ${body.error_description ?? ""}`);
  return body;
}

async function accessToken() {
  const body = await tokenRequest({
    client_id: need("GSC_CLIENT_ID"),
    client_secret: need("GSC_CLIENT_SECRET"),
    refresh_token: need("GSC_REFRESH_TOKEN"),
    grant_type: "refresh_token",
  });
  return body.access_token;
}

async function api(token, url, options = {}) {
  const response = await request(url, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : {};
  if (!response.ok) throw new Error(`${response.status} ${body.error?.message ?? text}`);
  return body;
}

async function auth() {
  const clientId = need("GSC_CLIENT_ID");
  const clientSecret = need("GSC_CLIENT_SECRET");
  const state = randomBytes(16).toString("hex");
  const verifier = randomBytes(32).toString("base64url");
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirect,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/webmasters",
    access_type: "offline",
    prompt: "consent",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  });
  console.log(`Open this address, sign in with the Search Console owner account and allow access:\n\nhttps://accounts.google.com/o/oauth2/v2/auth?${query}\n`);
  const code = await new Promise((resolve, reject) => {
    server.on("request", (req, res) => {
      const params = new URL(req.url, redirect).searchParams;
      if (params.get("state") !== state) return res.writeHead(404).end();
      res.end("You can close this tab and return to the terminal.");
      params.get("code") ? resolve(params.get("code")) : reject(new Error(params.get("error") ?? "no code returned"));
    });
  });
  server.close();
  const body = await tokenRequest({ client_id: clientId, client_secret: clientSecret, code, code_verifier: verifier, redirect_uri: redirect, grant_type: "authorization_code" });
  writeFileSync(".env.gsc", `GSC_CLIENT_ID=${clientId}\nGSC_CLIENT_SECRET=${clientSecret}\nGSC_REFRESH_TOKEN=${body.refresh_token}\n`, { mode: 0o600 });
  console.log("Saved to .env.gsc (ignored by git). Copy the three values into GitHub repository secrets.");
}

/** Pages listed in the live sitemap, each checked for things that keep it out of search */
async function discover() {
  const response = await request(SITEMAP_URL);
  if (!response.ok) throw new Error(`Sitemap returned ${response.status}`);
  const xml = await response.text();
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
    url: block.match(/<loc>(.*?)<\/loc>/)[1].replaceAll("&amp;", "&"),
    lastmod: block.match(/<lastmod>(.*?)<\/lastmod>/)?.[1] ?? "",
  }));
  const unique = [...new Map(entries.map((entry) => [entry.url, entry])).values()];
  const trim = (url) => url?.replace(/\/$/, "");
  for (const page of unique) {
    const res = await request(page.url, { redirect: "manual" });
    const html = res.status === 200 ? await res.text() : "";
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    page.problems = [];
    if (res.status !== 200) page.problems.push(`HTTP ${res.status}`);
    if (/noindex/i.test(res.headers.get("x-robots-tag") ?? "") || /<meta name="robots" content="[^"]*noindex/i.test(html)) page.problems.push("noindex");
    if (res.status === 200 && trim(canonical) !== trim(page.url)) page.problems.push(`canonical is ${canonical ?? "missing"}`);
    await sleep(PAUSE_MS);
  }
  return unique;
}

function stateOf(result) {
  if (!result || result.error) return "error";
  if (result.verdict === "PASS") return "indexed";
  return result.lastCrawlTime ? "crawled, not indexed" : "discovered in sitemap, not crawled";
}

async function monitor(force) {
  mkdirSync(DIR, { recursive: true });
  const stateFile = `${DIR}/state.json`;
  const previous = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")) : { pages: {}, history: [] };
  const pages = await discover();
  const changed = pages.filter((page) => previous.pages[page.url] !== page.lastmod).map((page) => page.url);
  const removed = Object.keys(previous.pages).filter((url) => !pages.some((page) => page.url === url));
  const token = await accessToken();
  const feed = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}/sitemaps/${encodeURIComponent(SITEMAP_URL)}`;
  const bad = pages.filter((page) => page.problems.length);
  let submission = "not needed: sitemap unchanged";
  let submitted = false;
  if (force || changed.length || removed.length) {
    if (bad.length) submission = `held back: ${bad.length} listed page(s) have problems`;
    else {
      await api(token, feed, { method: "PUT" });
      submission = `submitted ${new Date().toISOString()}`;
      submitted = true;
    }
  }
  log(`sitemap ${submission}`);
  const status = await api(token, feed).catch((error) => ({ error: error.message }));

  // Changed pages first, then the rest, within the daily cap
  const queue = [...pages].sort((a, b) => changed.includes(b.url) - changed.includes(a.url)).slice(0, MAX_INSPECT);
  for (const page of queue) {
    try {
      const body = await api(token, "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
        method: "POST",
        body: JSON.stringify({ inspectionUrl: page.url, siteUrl: SITE }),
      });
      page.result = body.inspectionResult.indexStatusResult;
    } catch (error) {
      page.result = { error: error.message };
      log(`inspection failed for ${page.url}: ${error.message}`);
    }
    await sleep(PAUSE_MS);
  }

  const count = (state) => queue.filter((page) => stateOf(page.result) === state).length;
  const history = [{ at: new Date().toISOString(), changed, removed, submission }, ...previous.history].slice(0, 20);
  let commits = "";
  try {
    commits = execFileSync("git", ["log", "-5", "--date=short", "--format=- %ad %s"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {}
  const cell = (value) => String(value ?? "").replaceAll("|", "\\|").replaceAll("<", "&lt;");
  const report = [
    "# Search Console report",
    "",
    `Property \`${SITE}\`, generated ${new Date().toISOString()}`,
    "",
    "| Discovered in sitemap | Inspected | Indexed | Crawled, not indexed | Not crawled | Inspection errors | Page problems |",
    "|---|---|---|---|---|---|---|",
    `| ${pages.length} | ${queue.length} | ${count("indexed")} | ${count("crawled, not indexed")} | ${count("discovered in sitemap, not crawled")} | ${count("error")} | ${bad.length} |`,
    "",
    "## Sitemap",
    "",
    `- This run: ${submission}`,
    `- Google's record: ${status.error ?? `last submitted ${status.lastSubmitted ?? "never"}, last downloaded ${status.lastDownloaded ?? "never"}, errors ${status.errors ?? 0}, warnings ${status.warnings ?? 0}`}`,
    "- Submitting a sitemap does not guarantee indexing.",
    "",
    "## Pages",
    "",
    "| Page | State | Coverage | Last crawl | Google's canonical | Problems |",
    "|---|---|---|---|---|---|",
    ...pages.map((page) => {
      const r = page.result;
      return `| ${[page.url, r ? stateOf(r) : "not inspected this run", r?.coverageState, r?.lastCrawlTime, r?.googleCanonical, [...page.problems, r?.error].filter(Boolean).join("; ")].map(cell).join(" | ")} |`;
    }),
    "",
    "## Recent publishing activity",
    "",
    ...history.slice(0, 5).map((run) => `- ${run.at}: ${run.changed.length} changed, ${run.removed.length} removed`),
    "",
    commits,
  ].join("\n");
  writeFileSync(`${DIR}/report.md`, report);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, report);
  // Remember new dates only once Google has been told, so a failed run tries again
  const seen = submitted || (!changed.length && !removed.length) ? Object.fromEntries(pages.map((p) => [p.url, p.lastmod])) : previous.pages;
  writeFileSync(stateFile, JSON.stringify({ pages: seen, history }, null, 2));
  log(`report written to ${DIR}/report.md`);
}

const command = process.argv[2] ?? "monitor";
try {
  if (command === "auth") await auth();
  else if (command === "monitor" || command === "submit") await monitor(command === "submit");
  else throw new Error(`Unknown command ${command}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
