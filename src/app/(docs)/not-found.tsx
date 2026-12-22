import { IndexHeader } from "@/components/docs/tier-index"
import { TextLink } from "@/components/docs/docs-page"

// Next's own 404 follows the system theme, so it turns white when the site is set to dark.
export default function NotFound() {
  return (
    <div className="pt-8">
      <IndexHeader title="Page not found">
        Nothing lives at this address. Press / to search the docs, or <TextLink href="/components">browse every component</TextLink>.
      </IndexHeader>
    </div>
  )
}
