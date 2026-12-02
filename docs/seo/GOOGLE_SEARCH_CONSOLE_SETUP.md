# Search Console, Analytics and Bing setup

Menu names may differ slightly from the current interfaces.

## 1. Verify ownership

- Best: add a **Domain** property for `hackon-line.co.in` in Google Search Console and add the DNS TXT record at your domain provider.
- Alternative: add a URL-prefix property for `https://www.hackon-line.co.in/`, choose "HTML tag", and set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to the tag's content value in Vercel (Project settings, Environment variables). Redeploy, then press Verify.

## 2. Submit the sitemap

Sitemaps, then submit `https://www.hackon-line.co.in/sitemap.xml`.

## 3. Request indexing

Use URL Inspection on `/`, the guide and each track page, then "Request indexing". A request does not guarantee indexing.

## 4. Validate structured data (after deployment)

- https://search.google.com/test/rich-results
- https://validator.schema.org/

## 5. Monitor

- Performance: impressions, clicks, queries and pages, weekly. Filter queries containing "hack on" for brand searches.
- Page indexing: read each reason. "Duplicate, Google chose different canonical" or "Crawled, currently not indexed" need a look.
- Core Web Vitals and Events enhancement reports.

## 6. Google Analytics 4

1. Create a GA4 property and web data stream.
2. Set `NEXT_PUBLIC_GA_ID` (looks like `G-XXXXXXXXXX`) in Vercel and redeploy. Without it, no analytics loads.
3. Keep Enhanced measurement on; it records outbound clicks.
4. Check whether you need a privacy notice or consent banner for your visitors.
5. Link GA4 to Search Console.

## 7. Track organic registrations

Registration happens off this site, so GA4 sees only the click to it. Once the real registration link exists, mark its outbound click as a key event and compare by "Session default channel group: Organic Search". Completed registrations come from the platform's own dashboard; add a "How did you hear about us?" question there. Use UTM tags on links you share, never on internal links.

## 8. Bing Webmaster Tools

Import the Search Console property, or set `NEXT_PUBLIC_BING_SITE_VERIFICATION` and redeploy. Submit the same sitemap.
