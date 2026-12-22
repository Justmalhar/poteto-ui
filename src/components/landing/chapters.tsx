import { findItem, navGroups } from "@/components/docs/nav"
import { AnswerWall } from "./answer-wall"
import { SectionHead } from "./section-head"
import { TemplateStage } from "./template-stage"
import { ThemeLab } from "./theme-lab"
import { TiltOpen } from "./tilt-open"

const screens = ["mission-control", "image-studio", "model-analytics", "coding-agent", "research-chat"].map((slug) => {
  const item = findItem(slug)!
  return { name: item.name, title: item.title, demo: item.demos[0].id }
})
const href = (tier: string) => navGroups().find((group) => group.tier === tier)!.href

export function Chapters() {
  return (
    <>
      <AnswerWall>
        <SectionHead id="answers" title="Answers people can use." link={{ href: href("generative"), label: "See every answer card" }}>
          Turn a tool result into a map, a chart or a booking. Each card streams in, handles its own errors and stays usable in a narrow chat.
        </SectionHead>
      </AnswerWall>
      <section aria-labelledby="screens" className="mx-auto w-full max-w-[1408px] overflow-x-clip px-5 pt-28 md:px-8 md:pt-44">
        <SectionHead id="screens" title="Whole screens, ready to edit." link={{ href: href("template"), label: "Browse templates" }} className="mb-12 items-center text-center md:mb-16">
          Start from a finished app and change what you need. These are running now, so try them.
        </SectionHead>
        <TiltOpen>
          <TemplateStage screens={screens} />
        </TiltOpen>
      </section>
      <section aria-labelledby="theme" className="mx-auto w-full max-w-[1408px] px-5 pt-28 pb-28 md:px-8 md:pt-44 md:pb-44">
        <SectionHead id="theme" title="Make it yours." link={{ href: "/docs/theming", label: "Theming guide" }} className="mb-12 md:mb-16">
          Every color comes from a few CSS variables. Change one and the whole library follows, in light and dark.
        </SectionHead>
        <ThemeLab />
      </section>
    </>
  )
}
