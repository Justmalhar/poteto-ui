"use client"

import * as React from "react"
import { MapPinIcon, PackageSearchIcon, ScrollTextIcon, TruckIcon, WarehouseIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { InlineCitation } from "@/components/ai/inline-citation"
import { ToolApproval } from "@/components/ai/tool-approval"
import { ToolCall } from "@/components/ai/tool-call"

type Tool = { name: string; icon: React.ReactNode; detail: string; seconds: number }
type Ticket = { id: string; from: string; subject: string; message: string; status: Status; note: string; tools: Tool[]; reply?: React.ReactNode }

const POLICY = { url: "https://help.copperpot.example/returns", title: "Returns policy", description: "Used cookware can come back within 60 days. We refund the price and keep a $6 return fee." }

const FIND = { name: "Find order", icon: <PackageSearchIcon /> }

const TICKETS: Ticket[] = [
  {
    id: "4431",
    from: "Owen Park",
    subject: "Kettle came without a lid",
    message: "Hi, my kettle arrived today but there is no lid in the box. I leave on Saturday, can you sort it before then?",
    status: "waiting",
    note: "Needs you",
    tools: [
      { ...FIND, detail: "8812, delivered today", seconds: 0.6 },
      { name: "Check stock", icon: <WarehouseIcon />, detail: "31 lids in Leeds", seconds: 0.4 },
    ],
  },
  {
    id: "4430",
    from: "Lena Fischer",
    subject: "Can I return a used pan?",
    message: "I cooked with the pan twice and it is too heavy for me. Can I still send it back?",
    status: "done",
    note: "Solved in 38s",
    tools: [{ name: "Read policy", icon: <ScrollTextIcon />, detail: "Returns, used items", seconds: 0.5 }],
    reply: (
      <>
        Yes, you can. Used pans come back within 60 days, and we keep $6 for the return label. <InlineCitation index={1} source={POLICY} /> Your label is attached.
      </>
    ),
  },
  {
    id: "4428",
    from: "Aiko Tan",
    subject: "Change my delivery address",
    message: "I moved last week. Please send order 8790 to 14 Mill Lane instead.",
    status: "done",
    note: "Solved in 52s",
    tools: [
      { ...FIND, detail: "8790, not shipped yet", seconds: 0.6 },
      { name: "Update address", icon: <MapPinIcon />, detail: "14 Mill Lane", seconds: 0.7 },
    ],
    reply: "Done. Order 8790 now goes to 14 Mill Lane, and it leaves our warehouse tomorrow morning.",
  },
  {
    id: "4427",
    from: "Sam Whitlock",
    subject: "Where is my parcel?",
    message: "Tracking has said the same thing for three days. Is it lost?",
    status: "done",
    note: "Solved in 29s",
    tools: [
      { ...FIND, detail: "8764, sent December 14", seconds: 0.5 },
      { name: "Ask the carrier", icon: <TruckIcon />, detail: "Held in Bristol by snow", seconds: 1.8 },
    ],
    reply: "It is not lost. Snow stopped the vans in Bristol, and they expect to deliver on Monday. I will write again if that changes.",
  },
  {
    id: "4425",
    from: "Nadia Rahman",
    subject: "Is the blue mug lead free?",
    message: "It is for my daughter, so I want to be sure about the glaze.",
    status: "queued",
    note: "Passed to Dana",
    tools: [{ name: "Read product page", icon: <ScrollTextIcon />, detail: "Does not say", seconds: 0.4 }],
    reply: "I could not find a test report for this glaze, and I will not guess. Dana from our team is checking with the maker and will write to you today.",
  },
]

const REPLY = "text-prose font-normal text-pretty"

function Reply({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg bg-wash-faint p-4">
      <p className="text-caption text-muted-foreground">Reply to {to}</p>
      <p className={REPLY}>{children}</p>
    </div>
  )
}

function Tools({ tools }: { tools: Tool[] }) {
  return (
    // The rows bring their own padding, so they hang out by it and their icons line up with the text.
    <div className="-mx-4 -my-3 flex flex-col">
      {tools.map((tool) => (
        <ToolCall key={tool.name} name={tool.name} icon={tool.icon} description={tool.detail} status="done" duration={tool.seconds} stroke={false} className="[&:not(:first-child)]:-mt-3" />
      ))}
    </div>
  )
}

function Lid({ answer, onAnswer }: { answer?: "sent" | "held"; onAnswer: (answer: "sent" | "held") => void }) {
  const pressed = React.useRef(false)
  return (
    <>
      <p className={REPLY}>The lid was packed separately and missed the parcel. If it ships by 5 PM, Owen has it on Friday.</p>
      {answer === "sent" ? (
        // The pressed button is gone, so focus moves to what replaced it.
        <div
          tabIndex={-1}
          ref={(result) => {
            if (result && pressed.current) result.focus({ preventScroll: true })
            pressed.current = false
          }}
          className="flex animate-in flex-col gap-3 outline-none fade-in slide-in-from-bottom-2 duration-[260ms] ease-out-soft motion-reduce:slide-in-from-bottom-0"
        >
          <ToolCall name="Ship the lid" icon={<TruckIcon />} description="Next day, approved by you" status="done" duration={0.9} />
          <Reply to="Owen">Sorry about that. Your lid left Leeds today and arrives on Friday, so you will have it before your trip. Nothing to send back.</Reply>
        </div>
      ) : (
        <ToolApproval
          name="Ship the lid"
          icon={<TruckIcon />}
          description="Next day to Owen Park, $7.40"
          command="ship --order 8812 --part lid --service next-day"
          approveLabel="Ship it"
          denyLabel="Hold"
          onApprove={() => {
            pressed.current = true
            onAnswer("sent")
          }}
          onDeny={() => onAnswer("held")}
        />
      )}
    </>
  )
}

/** The product at work: a queue the visitor can open, with one ticket that waits for their yes. */
function SupportDeskScene({ className }: { className?: string }) {
  const [answer, setAnswer] = React.useState<"sent" | "held">()
  const tickets = TICKETS.map((ticket): Ticket =>
    ticket.id !== TICKETS[0].id || !answer ? ticket : answer === "sent" ? { ...ticket, status: "done", note: "Solved with you" } : { ...ticket, status: "cancelled", note: "On hold" }
  )
  return (
    <Tabs
      defaultValue={TICKETS[0].id}
      orientation="vertical"
      className={cn("@container w-full overflow-hidden rounded-xl bg-card text-left", className)}
    >
      <div className="flex w-full flex-col @2xl:min-h-[568px] @2xl:flex-row">
        <div className="flex shrink-0 flex-col gap-2 p-2 @2xl:w-[272px] @2xl:p-3">
          <p className="hidden px-3 pt-2 pb-1 text-label font-medium @2xl:block">Today</p>
          <TabsList aria-label="Tickets" className="w-full gap-0.5 bg-transparent p-0 [&_[data-slot=tabs-indicator]]:rounded-lg! [&_[data-slot=tabs-indicator]]:bg-wash! [&_[data-slot=tabs-indicator]]:shadow-none!">
            {tickets.map((ticket) => (
              <TabsTrigger key={ticket.id} value={ticket.id} className="h-auto! items-start gap-2.5 rounded-lg! px-3 py-2.5 text-left motion-safe:active:not-disabled:not-aria-disabled:scale-[0.98] @2xl:py-3">
                <StatusIcon status={ticket.status} aria-hidden className="mt-px" />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-foreground">{ticket.subject}</span>
                  <span className="hidden truncate text-caption text-muted-foreground @2xl:block">{ticket.from}</span>
                </span>
                <span className="shrink-0 text-caption text-muted-foreground @2xl:hidden">{ticket.note}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {tickets.map((ticket) => (
          <TabsContent key={ticket.id} value={ticket.id} className="flex flex-col gap-5 rounded-none px-4 pt-4 pb-5 shadow-[0_-1px_0_var(--border)] @2xl:p-6 @2xl:shadow-[-1px_0_0_var(--border)]">
            <div className="flex items-center gap-2 text-ui font-medium">
              <h3 className="me-auto min-w-0 truncate text-title font-medium text-foreground">{ticket.subject}</h3>
              <StatusIcon status={ticket.status} aria-hidden />
              <span role="status" className="shrink-0 text-ink-64">{ticket.note}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-caption text-muted-foreground">{ticket.from}</p>
              <p className={REPLY}>{ticket.message}</p>
            </div>
            <Tools tools={ticket.tools} />
            {ticket.id === TICKETS[0].id && <Lid answer={answer} onAnswer={setAnswer} />}
            {ticket.reply && <Reply to={ticket.from.split(" ")[0]}>{ticket.reply}</Reply>}
          </TabsContent>
        ))}
      </div>
    </Tabs>
  )
}

export { SupportDeskScene }
