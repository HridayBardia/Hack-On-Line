# Technical SEO reference

## Where things live

| Concern | File |
|---|---|
| Canonical host, event dates | `src/lib/event.ts` |
| Titles, descriptions, social tags, JSON-LD | `src/lib/seo.ts` |
| Schedule | `src/lib/schedule.ts` |
| Track data and page text | `src/lib/tracks.ts`, `src/lib/trackGuides.ts` |
| Sitemap, robots | `src/app/sitemap.ts`, `src/app/robots.ts` |
| Headers on Vercel / Cloudflare | `vercel.json` / `public/_headers` |
| Share image | `public/og-hack-on-line-2027.png` (dates are drawn into it) |

## URLs

`/`, `/guides/24-hour-virtual-hackathon`, `/tracks/{agriculture, healthcare, space, crypto-privacy, clean-green-tech}`. One sitemap is enough; no index needed.

## Structured data

- Every page: `Organization`, `WebSite`, `WebPage`.
- Home: `Event` (online, scheduled, free, no `availability` yet).
- Subpages: `BreadcrumbList`.
- No `FAQPage`: third-party reports say Google stopped showing FAQ rich results in May 2026.
- No `sameAs`, ratings, sponsors or performers: none are verified on the site.

## Rules when changing the site

1. A new page needs `pageMetadata()`, one H1 and an entry in `sitemap.ts`; then update `UPDATED` there.
2. If dates change, update `event.ts`, `schedule.ts`, the page text, `HOME_DESCRIPTION` and the share image.
3. If the event is postponed or cancelled, change `eventStatus`; do not delete the markup.
4. When registration opens, add the real registration link and set the offer's `url` and `availability`.
5. After the event, publish results on the same site and move the home page to the next edition.

## Core Web Vitals

Targets: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Only field data (Search Console, PageSpeed Insights) shows whether real visitors meet them.
