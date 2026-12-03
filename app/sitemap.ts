import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/blog";
import { COUNTY_CONTENT } from "@/content/counties";
import { BOROUGH_CONTENT } from "@/content/boroughs";
import { FIXTURE_LISTINGS } from "@/lib/idx/fixture-data";
import { isFixtureMode } from "@/lib/idx";
import { listingPath } from "@/lib/idx/listing-url";
import { SITE } from "@/lib/site";
import { GOVCON_PAGE_PATH, publishReady } from "@/lib/govcon-company";

// Regenerate hourly — harmless in fixture mode, honest once the live feed rotates.
// (A CRM publish also revalidates /sitemap.xml through /api/revalidate.)
export const revalidate = 3600;

/** A post's last change is its `updated` date when it has one (round 32, 2026-11-16: the sitemap had told Google the assessment
 *  post was unchanged since its first date after two rewrites). */
export const postLastModified = (p: { date: string; updated?: string }) => new Date(p.updated ?? p.date);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE.url.replace(/\/$/, "");
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, priority: 1, changeFrequency: "daily", lastModified: now },
    { url: `${base}/search`, priority: 0.9, changeFrequency: "daily", lastModified: now },
    { url: `${base}/selling`, priority: 0.9, changeFrequency: "monthly", lastModified: now },
    { url: `${base}/buying`, priority: 0.8, changeFrequency: "monthly", lastModified: now },
    { url: `${base}/home-value`, priority: 0.9, changeFrequency: "monthly", lastModified: now },
    { url: `${base}/financing`, priority: 0.7, changeFrequency: "monthly", lastModified: now },
    { url: `${base}/top-areas`, priority: 0.8, changeFrequency: "monthly", lastModified: now },
    { url: `${base}/who-we-are`, priority: 0.6, changeFrequency: "monthly", lastModified: now },
    { url: `${base}/reviews`, priority: 0.6, changeFrequency: "monthly", lastModified: now },
    { url: `${base}/blog`, priority: 0.7, changeFrequency: "weekly", lastModified: now },
    { url: `${base}/connect`, priority: 0.7, changeFrequency: "yearly", lastModified: now },
    // Public and indexable but missing from this inventory until round 41 — found while
    // building the HTML site map (app/sitemap/directory.ts), which lists both.
    { url: `${base}/plan`, priority: 0.5, changeFrequency: "monthly", lastModified: now },
    { url: `${base}/sitemap`, priority: 0.3, changeFrequency: "weekly", lastModified: now },
    { url: `${base}/privacy-policy`, priority: 0.2, changeFrequency: "yearly", lastModified: now },
    { url: `${base}/dmca-terms`, priority: 0.2, changeFrequency: "yearly", lastModified: now },
    // REALTYLT LLC's government services page (GovCon plan 2026-12-03, Task 9.2): listed only once its
    // capability facts are complete. Until then the page is noindex, and a sitemap must not list a noindex page.
    ...(publishReady()
      ? [{ url: `${base}${GOVCON_PAGE_PATH}`, priority: 0.5, changeFrequency: "monthly" as const, lastModified: now }]
      : []),
  ];

  const counties: MetadataRoute.Sitemap = [...COUNTY_CONTENT, ...BOROUGH_CONTENT].map((a) => ({
    url: `${base}/top-areas/${a.slug}`,
    priority: 0.8,
    changeFrequency: "weekly",
    lastModified: now,
  }));

  // Everything published from the CRM (docs/BLOG-CMS.md), plus the static posts that are
  // real articles. The seeded stubs are EXCLUDED: `placeholder` means the body is
  // "[Placeholder draft…]", and submitting a thin page for indexing is asking for the
  // whole directory to be judged by it. They are noindex per-post in app/blog/[slug],
  // so the sitemap and the page agree. Publishing the real article from the CRM under the
  // same slug clears `placeholder` and the URL returns here on its own.
  const posts: MetadataRoute.Sitemap = (await getArticles())
    .filter((p) => !p.placeholder)
    .map((p) => ({
      url: `${base}/blog/${p.slug}`,
      priority: 0.5,
      changeFrequency: "monthly",
      lastModified: postLastModified(p),
    }));

  // Listing URLs only in fixture mode are stable enough to publish; the live feed
  // rotates, so keep the sitemap to evergreen pages when the real MLS is connected.
  const listings: MetadataRoute.Sitemap = isFixtureMode()
    ? FIXTURE_LISTINGS.map((l) => ({
        url: `${base}${listingPath(l)}`,
        priority: 0.4,
        changeFrequency: "weekly" as const,
        lastModified: new Date(l.modificationTimestamp),
      }))
    : [];

  return [...staticPages, ...counties, ...posts, ...listings];
}
