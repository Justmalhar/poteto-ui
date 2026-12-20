import { FOOTER_COLUMNS, SiteFooter } from "@/components/sections/site-footer"

export default function SiteFooterLinks() {
  return <SiteFooter newsletter={false} status={null} columns={FOOTER_COLUMNS.slice(0, 3)} tagline="Answers with sources, actions with approval." />
}
