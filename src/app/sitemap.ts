import type { MetadataRoute } from "next";
import { GUIDE_PATH } from "@/lib/guide";
import { absoluteUrl } from "@/lib/seo";
import { tracks } from "@/lib/tracks";

export const dynamic = "force-static";

// Change this date when page content changes. A date that moves on every build gets ignored.
const UPDATED = "2026-12-02";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", GUIDE_PATH, ...tracks.map((track) => `/tracks/${track.slug}`)].map((path) => ({
    url: absoluteUrl(path),
    lastModified: UPDATED,
  }));
}
