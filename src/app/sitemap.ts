import type { MetadataRoute } from "next"
import { PAGES } from "@/components/docs/pages"
import { SITE_URL } from "./_brand/site"

// No lastModified: hosts build from a shallow clone, where every file carries the date of the deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }, ...PAGES.map((page) => ({ url: `${SITE_URL}${page.path}` }))]
}
