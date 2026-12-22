import type { MetadataRoute } from "next"
import { SITE_URL } from "./_brand/site"

// Previews stay out of search through their own noindex tag, which a crawler can only read if it may fetch them.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
