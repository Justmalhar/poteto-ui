import { GITHUB_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/app/_brand/site"
import { findPage, socialImagePath } from "./pages"

const WEBSITE = { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL, description: SITE_DESCRIPTION, inLanguage: "en" }
const LICENSE = "https://opensource.org/license/mit"

function JsonLd({ graph }: { graph: object[] }) {
  // "<" is escaped so that no string can close the script tag.
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

// For the landing page: the site, and the library as open source code.
export function SiteJsonLd() {
  return (
    <JsonLd
      graph={[
        WEBSITE,
        {
          "@type": "SoftwareSourceCode",
          "@id": `${SITE_URL}/#source`,
          name: SITE_NAME,
          description: SITE_DESCRIPTION,
          url: SITE_URL,
          codeRepository: GITHUB_URL,
          programmingLanguage: "TypeScript",
          runtimePlatform: "React",
          license: LICENSE,
        },
      ]}
    />
  )
}

// For a docs page: its place in the site, and an article entry unless it is only a list of links.
export function PageJsonLd({ path }: { path: string }) {
  const page = findPage(path)
  if (!page) return null
  const url = `${SITE_URL}${path}`
  const trail = [{ title: SITE_NAME, path: "" }, ...page.parents, page]
  return (
    <JsonLd
      graph={[
        {
          "@type": "BreadcrumbList",
          itemListElement: trail.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.title, item: `${SITE_URL}${crumb.path}` })),
        },
        ...(page.kind === "index"
          ? []
          : [
              {
                "@type": "TechArticle",
                headline: page.headline,
                description: page.summary,
                url,
                mainEntityOfPage: url,
                image: `${SITE_URL}${socialImagePath(path)}`,
                inLanguage: "en",
                isPartOf: WEBSITE,
              },
            ]),
      ]}
    />
  )
}
