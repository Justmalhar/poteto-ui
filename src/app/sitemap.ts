import type { MetadataRoute } from "next"
import { catalog } from "@/catalog/generated"
import { navGroups } from "@/components/docs/nav"
import { GUIDES } from "@/components/docs/guides"
import { SITE_URL } from "./_brand/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/components", ...navGroups().map((group) => group.href).filter((href) => !href.includes("#")), ...GUIDES.map((guide) => guide.href), ...catalog.map((item) => `/components/${item.name}`)]
  return paths.map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}` }))
}
