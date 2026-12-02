# SEO implementation report, 2 December 2026

Issues discovered and their status: see [SEO_AUDIT.md](SEO_AUDIT.md).

Event details used: 27–28 February 2027, 9:00 AM to 9:00 AM IST, teams of 1–5. The original SEO brief listed 30–31 January and 1–4; those were out of date. Assumed: the year 2027 and awards at 6:30 PM.

## Fixed

Canonical host and tags; unique titles and descriptions; Open Graph and X cards with a new 1200×630 image; JSON-LD; sitemap and robots.txt; 404 title; FAQ answers in HTML; heading order in the rules section; five track pages and a preparation guide with internal links; WebP logo; hero text now says free, online, 24-hour.

## Files

- New: `src/lib/{seo,guide,rubric,tracks,trackGuides}.ts`, `src/components/seo/{JsonLd,Analytics,ContentPage}.tsx`, `src/components/HomeView.tsx`, `src/app/tracks/[slug]/page.tsx`, `src/app/guides/24-hour-virtual-hackathon/page.tsx`, `public/logo.webp`, `public/og-hack-on-line-2027.png`, `vercel.json`, `docs/seo/*`
- Changed: `src/app/{page,layout,not-found}.tsx`, `src/app/{robots,sitemap}.ts`, `src/app/globals.css`, `src/lib/event.ts`, `public/_headers`, `src/components/common/PillNav.tsx`, `src/components/sections/{Hero,TracksSection,RulesSection,FaqSection,FooterSection}.tsx`
- Changed in the earlier date and judging update: `src/lib/{schedule,event}.ts`, several components and `scripts/generate-brochure.js`

## Schema and metadata

See [TECHNICAL_SEO.md](TECHNICAL_SEO.md). Home title: "Hack On-Line 2027 | Free 24-Hour Global Online Hackathon".

## Performance

- Main logo: 207 KB PNG to 50 KB WebP.
- The small-label font is no longer preloaded.
- New pages add no page-specific effects or animation.
- Image cache headers added for Vercel.

## Validation performed (local build in a clean copy)

| Check | Result |
|---|---|
| `next build` with type check; `eslint` | Pass |
| Automated tests | None exist in the project |
| 7 pages: title, description, canonical, share image, one H1, image `alt` attributes | Pass |
| JSON-LD parses | Pass (syntax only) |
| Internal `href`/`src` targets exist | Pass |
| Headless browser at 390 px and 1366 px: horizontal overflow, broken images, console errors | None found |
| FAQ opens and closes; calendar link carries the new dates | Pass |
| Layout shift on load (local) | 0.000 |
| Largest contentful paint (local, unthrottled) | At most 652 ms in the final run; an earlier run measured 1308 ms on the first mobile load of `/` |

## Not performed

- Rich Results Test and Schema Markup Validator (need the deployed pages).
- INP, field Core Web Vitals, Lighthouse or throttled-network tests. The local timings say nothing certain about real visitors.
- Testing `vercel.json` headers on Vercel.
- Registration: it is not open, so there is no flow to test.
- Indexing status of any page.
- External link `celestrak.org` could not be reached from the build machine (a web search shows the site).
- Testing on real phones, or clicking through every animation.

## Remaining manual tasks (need your accounts or decisions)

1. Commit and deploy.
2. Confirm `www` stays the primary domain in Vercel.
3. Search Console, Bing and GA4 setup: [GOOGLE_SEARCH_CONSOLE_SETUP.md](GOOGLE_SEARCH_CONSOLE_SETUP.md).
4. Validate structured data on the live pages.
5. Open registration and add the real link.
6. List the event and start outreach: [BACKLINK_STRATEGY.md](BACKLINK_STRATEGY.md).
7. Review the new page text for accuracy.
8. Decide on the open issues in the audit.
9. Run `npm ci` in your local folder; its installed packages are incomplete.
