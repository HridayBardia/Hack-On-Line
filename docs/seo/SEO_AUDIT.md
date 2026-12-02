# SEO audit: www.hackon-line.co.in

Audited 2 December 2026: the source code, and the live site as it was before these changes.

## Architecture

- Next.js 16 (App Router), React 19, Tailwind 4, exported as static files (`output: "export"`).
- The live site is served by **Vercel** (`Server: Vercel`). The repository also holds Cloudflare config (`wrangler.jsonc`, `public/_headers`), which Vercel ignores.
- Before this work there was one indexable page, `/`.

## Issues by priority

| # | Priority | Issue found | Status |
|---|---|---|---|
| 1 | Critical | Canonical host mismatch: the site serves on `www`, the apex redirects to it, but sitemap, robots.txt, `og:url` and share images used the apex | Fixed |
| 2 | Critical | No canonical link tag | Fixed |
| 3 | Critical | The live site still shows 30–31 January (the new dates are not deployed) | Fixed in code, **needs deployment** |
| 4 | High | No structured data | Fixed |
| 5 | High | One URL only, so nothing could rank for track or preparation searches | Fixed: 5 track pages and 1 guide |
| 6 | High | Only the first FAQ answer was in the HTML | Fixed |
| 7 | High | Full schedule not in the home page HTML (the journey section shows one stage at a time) | Fixed on the guide page |
| 8 | Medium | Share image was the bare logo, declared 1024×1024 but really 700×475, on a large-image card | Fixed: 1200×630 image |
| 9 | Medium | Title led with "Premier 24H Virtual Developer Hackathon"; "free" and "online" missing | Fixed |
| 10 | Medium | 207 KB logo PNG as the main above-the-fold image | Fixed: 50 KB WebP |
| 11 | Medium | Heading levels skipped (`h5`) in the rules section | Fixed |
| 12 | Medium | `_headers` caching and security headers not applied on Vercel | Partly fixed in `vercel.json` (see below) |
| 13 | Low | Sitemap `lastmod` changed on every build | Fixed |
| 14 | Low | robots.txt disallowed a non-existent `/api/` | Removed |
| 15 | Low | 404 page had the home page title | Fixed |

## Already correct

HTTPS; permanent (308) redirects from HTTP and apex in one hop for the checked URLs; real 404 status; server-rendered HTML for the main sections; `lang="en"`; mobile viewport; one H1; self-hosted fonts with `display: swap`.

## Open issues (need a decision)

- **`.co.in` is a country domain.** Google treats it as targeted at India, which works against "global" searches. Moving to a generic domain is a business decision; if done, do it before building backlinks and redirect every URL.
- **Registration is not open.** There is no registration page or form. The footer "Unstop Portal" link goes to the Unstop home page.
- **Intro screen** covers the page for about 3 seconds on each load. Shortening it or showing it once per visitor would help perceived speed. Left unchanged to preserve the design.
- **Deep links to sections do not work on load:** `useSmoothScroll` scrolls to the top and removes the `#` part. Links such as `/#faq` shared elsewhere land at the top.
- **Team section** renders only in the browser, so crew names may be indexed late or not at all.
- **Content Security Policy** exists only in `_headers`. It was not copied to `vercel.json`, because it could not be tested against the live host.
- **Unused components** (`PlatformSection`, `VelocityMarquee`, `RegistrationModal`, `CommandPalette`, `IntroPreloader`) are not on any page.
