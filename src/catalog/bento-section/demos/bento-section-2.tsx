import { BentoSection, BENTO_TILES } from "@/components/sections/bento-section"

const PICK = ["code", "spend", "sources", "approval"]

const tiles = PICK.flatMap((id) => BENTO_TILES.filter((tile) => tile.id === id)).map((tile) => ({ ...tile, href: `#${tile.id}` }))

export default function BentoSectionLinked() {
  return <BentoSection eyebrow="For engineers" title="From bug report to merged fix." description="Each tile opens the page that explains it." tiles={tiles} />
}
