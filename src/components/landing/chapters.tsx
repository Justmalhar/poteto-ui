import { findItem, navGroups } from "@/components/docs/nav"
import { AnswerWall } from "./answer-wall"
import { RunControl } from "./run-control"
import { SectionHead } from "./section-head"
import { TemplateStage } from "./template-stage"
import { ThemeLab } from "./theme-lab"
import { TiltOpen } from "./tilt-open"

const screens = ["mission-control", "workflow-canvas", "ask-dashboard", "coding-agent", "image-studio"].map((slug) => {
  const item = findItem(slug)!
  return { name: item.name, title: item.title, demo: item.demos[0].id }
})
const control = [
  { slug: "computer-use", title: "Take the wheel.", text: "Watch the agent use a browser, step in where it needs you, then hand it back." },
  { slug: "message-queue", title: "Talk while it works.", text: "Add a note mid-run and choose when the agent reads it: after the run, at the next step or right now." },
  { slug: "budget-gate", title: "Cap what it spends.", text: "The run pauses at your limit and says what finishing would cost before you decide." },
  { slug: "checkpoint-timeline", title: "Go back a step.", text: "Restore any earlier point, and see what a restore cannot take back." },
  { slug: "run-receipt", title: "Undo what it changed.", text: "Every run ends with a list of its changes and an undo wherever one exists." },
].map((part) => ({ ...part, name: findItem(part.slug)!.title }))
const href = (tier: string) => navGroups().find((group) => group.tier === tier)!.href

export function Chapters() {
  return (
    <>
      <AnswerWall>
        <SectionHead id="answers" title="Answers people can use." link={{ href: href("generative"), label: "See every answer card" }}>
          Turn a tool result into a map, a chart or a booking. Each card streams in, handles its own errors and stays usable in a narrow chat.
        </SectionHead>
      </AnswerWall>
      <section aria-labelledby="control" className="mx-auto w-full max-w-[1408px] px-5 pt-28 md:px-8 md:pt-44">
        <RunControl parts={control}>
          <SectionHead id="control" title="People stay in charge.">
            Agents run for minutes and touch real things. These parts let someone steer, pause and undo. Try them.
          </SectionHead>
        </RunControl>
      </section>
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
