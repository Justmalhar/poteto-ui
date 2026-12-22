"use client"

import * as React from "react"
import { ArrowRightIcon, CheckIcon, TrainFrontIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ComputerFrame, ComputerTarget } from "@/components/ai/computer-use"

// A made up booking site, drawn at 800 by 500. Everything the agent presses is placed from TARGET, so the pointer cannot miss.
export const HALDEN_SCREEN = { width: 800, height: 500 }

const SEAT = { x: 64, y: 196, size: 38, gap: 9 }
const TARGET = {
  to: { x: 256, y: 232, width: 196, height: 56 },
  find: { x: 624, y: 232, width: 124, height: 56 },
  choose: { x: 648, y: 230, width: 96, height: 36 },
  seat: { x: SEAT.x + 6 * (SEAT.size + SEAT.gap), y: SEAT.y, width: SEAT.size, height: SEAT.size },
  next: { x: 592, y: 404, width: 152, height: 40 },
} satisfies Record<string, ComputerTarget>

const place = ({ x, y, width, height }: ComputerTarget): React.CSSProperties => ({ position: "absolute", left: x, top: y, width, height })
const INK_BUTTON = "flex items-center justify-center rounded-sm bg-signal text-title font-medium text-primary-foreground"

function Page({ user, children }: { user?: string; children: React.ReactNode }) {
  return (
    <div className="relative h-[500px] w-[800px] overflow-hidden bg-card text-foreground">
      <div className="absolute inset-x-0 top-0 z-10 flex h-14 items-center gap-6 bg-signal px-10 text-label font-medium text-primary-foreground">
        <span className="flex items-center gap-2 text-title">
          <TrainFrontIcon aria-hidden className="size-5" />
          Halden Rail
        </span>
        <span className="ms-auto">Tickets</span>
        <span>Timetable</span>
        <span>{user ?? "Sign in"}</span>
      </div>
      {children}
    </div>
  )
}

function Box({ label, value, on, target }: { label: string; value: React.ReactNode; on?: boolean; target: ComputerTarget }) {
  return (
    <div style={place(target)} className={cn("flex flex-col justify-center rounded-sm bg-wash px-3.5", on && "shadow-[inset_0_0_0_2px_var(--pt-signal)]")}>
      <span className="text-caption text-ink-3">{label}</span>
      <span className="text-title font-medium">{value}</span>
    </div>
  )
}

function SearchPage({ to, focus }: { to?: string; focus?: boolean }) {
  return (
    <Page>
      <div className="absolute inset-x-0 top-14 h-[210px] bg-[color-mix(in_srgb,var(--pt-signal)_12%,var(--card))]" />
      <svg aria-hidden viewBox="0 0 800 236" className="absolute inset-x-0 bottom-0 h-[236px] w-full text-signal">
        <path d="M0 66 120 24l130 34L390 8l150 48 120-30 140 34v176H0Z" fill="currentColor" opacity="0.12" />
        <path d="M0 128c120-44 210-30 320-6s230 34 480-26v140H0Z" fill="currentColor" opacity="0.2" />
        <path d="M0 182h800" stroke="currentColor" strokeWidth="4" opacity="0.7" />
        <path d="M430 178v-20c0-10 8-16 18-16h190c26 0 44 20 52 36Z" fill="currentColor" />
        <path d="M448 152h28v12h-28zM486 152h28v12h-28zM524 152h28v12h-28zM562 152h28v12h-28zM600 152h28v12h-28z" fill="var(--card)" opacity="0.9" />
        <path d="M0 184h800v52H0Z" fill="currentColor" opacity="0.28" />
      </svg>
      <p className="absolute top-[104px] left-10 text-[34px]/[40px] font-medium tracking-tight">Where are you going?</p>
      <p className="absolute top-[150px] left-10 text-title text-ink-3">Direct trains along the coast, from €9.</p>
      <div className="absolute top-[220px] left-9 h-20 w-[728px] rounded-lg bg-card shadow-float" />
      <Box label="From" value="Porto" target={{ x: 48, y: 232, width: 196, height: 56 }} />
      <Box label="To" value={to ?? (focus ? <span className="inline-block h-5 w-0.5 translate-y-1 bg-signal" /> : <span className="text-ink-3">Station</span>)} on={focus} target={TARGET.to} />
      <Box label="Leaving" value="Fri 14 Aug" target={{ x: 464, y: 232, width: 148, height: 56 }} />
      <span style={place(TARGET.find)} className={INK_BUTTON}>Find trains</span>
    </Page>
  )
}

const TRAINS = [
  ["07:10", "10:04", "2h 54m", "€31.00"],
  ["08:40", "11:32", "2h 52m", "€24.50"],
  ["10:10", "13:01", "2h 51m", "€28.00"],
  ["12:40", "15:36", "2h 56m", "€28.00"],
]

function ResultsPage() {
  return (
    <Page>
      <p className="absolute top-[78px] left-10 flex items-center gap-2 text-heading font-medium">Porto <ArrowRightIcon className="size-5 text-ink-3" /> Lisbon</p>
      <p className="absolute top-[108px] left-10 text-label text-ink-3">Friday 14 August, 1 adult</p>
      {TRAINS.map(([from, to, time, price], i) => (
        <div key={from} className="absolute left-10 flex h-[68px] w-[720px] items-center gap-6 rounded-md px-5 shadow-ring" style={{ top: 138 + i * 76 }}>
          <span className="text-heading font-medium tabular-nums">{from}</span>
          <span className="flex w-44 flex-col items-center gap-1.5 text-caption text-ink-3">
            {time}, direct
            <span className="h-0.5 w-full rounded-full bg-rule" />
          </span>
          <span className="text-heading font-medium tabular-nums">{to}</span>
          <span className="ms-auto me-28 text-title font-medium tabular-nums">{price}</span>
        </div>
      ))}
      {TRAINS.map(([from], i) => (
        <span key={from} style={place({ ...TARGET.choose, y: 154 + i * 76 })} className={cn(INK_BUTTON, "text-label")}>Choose</span>
      ))}
    </Page>
  )
}

const TAKEN = new Set([1, 2, 5, 8, 12, 13, 17, 19, 20, 24, 27, 28, 31, 35, 38])

function SeatsPage({ chosen }: { chosen?: boolean }) {
  return (
    <Page>
      <p className="absolute top-[78px] left-10 text-heading font-medium">Choose a seat</p>
      <p className="absolute top-[108px] left-10 text-label text-ink-3">Coach 4, the 08:40 to Lisbon</p>
      <div className="absolute top-[164px] left-10 h-[254px] w-[512px] rounded-lg bg-wash" />
      {Array.from({ length: 40 }, (_, i) => {
        const col = i % 10
        const row = Math.floor(i / 10)
        const mine = chosen && i === 6
        return (
          <span
            key={i}
            style={place({ x: SEAT.x + col * (SEAT.size + SEAT.gap), y: SEAT.y + row * (SEAT.size + 6) + (row > 1 ? 20 : 0), width: SEAT.size, height: SEAT.size })}
            className={cn("flex items-center justify-center rounded-sm text-caption font-medium", mine ? "bg-signal text-primary-foreground" : TAKEN.has(i) ? "bg-rule text-transparent" : "bg-card text-ink-3 shadow-ring")}
          >
            {mine ? <CheckIcon className="size-4" /> : `${col + 1}${"ABCD"[row]}`}
          </span>
        )
      })}
      <div className="absolute top-[164px] left-[576px] flex h-[296px] w-[184px] flex-col gap-3 rounded-lg p-4 text-label shadow-ring">
        <p className="text-title font-medium">Your trip</p>
        {[["Leaves", "08:40"], ["Arrives", "11:32"], ["Seat", chosen ? "7A" : "None"], ["Total", "€24.50"]].map(([key, value]) => (
          <p key={key} className="flex justify-between"><span className="text-ink-3">{key}</span><span className="font-medium tabular-nums">{value}</span></p>
        ))}
      </div>
      <span style={place(TARGET.next)} className={cn(INK_BUTTON, "text-label", !chosen && "bg-rule text-ink-3")}>Continue</span>
      <p className="absolute top-[434px] left-10 flex items-center gap-2 text-caption text-ink-3">
        <span className="size-3 rounded-dot bg-card shadow-ring" /> Free <span className="ms-3 size-3 rounded-dot bg-rule" /> Taken
      </p>
    </Page>
  )
}

export function SignInPage({ onSignIn }: { onSignIn?: () => void }) {
  const field = "h-10 w-full rounded-sm bg-card px-3 text-title shadow-ring outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--pt-signal)]"
  return (
    <Page>
      <div className="absolute inset-0 top-14 bg-[color-mix(in_srgb,var(--pt-signal)_12%,var(--card))]" />
      <form
        className="absolute top-[92px] left-[230px] flex w-[340px] flex-col gap-3 rounded-lg bg-card p-6 shadow-float"
        onSubmit={(event) => {
          event.preventDefault()
          onSignIn?.()
        }}
      >
        <p className="text-heading font-medium">Sign in to hold your seat</p>
        <p className="text-label text-ink-3">Seat 7A is yours for 10 minutes.</p>
        <label className="flex flex-col gap-1.5 text-ui font-medium">
          Email
          <input readOnly value="maya@lindqvist.example" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-ui font-medium">
          Password
          <input type="password" autoComplete="off" placeholder="Any password works here" className={field} />
        </label>
        <button type="submit" className={cn(INK_BUTTON, "mt-1 h-11 outline-none focus-visible:shadow-focus")}>Sign in</button>
      </form>
    </Page>
  )
}

export function CheckPage() {
  return (
    <Page>
      <div className="absolute inset-0 top-14 bg-[color-mix(in_srgb,var(--pt-signal)_12%,var(--card))]" />
      <div className="absolute top-[132px] left-[200px] flex w-[400px] flex-col gap-4 rounded-lg bg-card p-6 shadow-float">
        <p className="text-heading font-medium">Is a person booking this?</p>
        <p className="text-label text-ink-3">We noticed very fast clicks from this browser. Tick the box to go on to the 08:40 to Lisbon.</p>
        <label className="flex h-14 items-center gap-3 rounded-sm px-4 text-title font-medium shadow-ring">
          <input type="checkbox" className="size-5 accent-[var(--pt-signal)]" />
          Yes, I am here
        </label>
      </div>
    </Page>
  )
}

export function HeldPage() {
  return (
    <Page user="Maya L.">
      <p className="absolute top-[84px] left-10 flex items-center gap-2 text-heading font-medium">
        <CheckIcon className="size-6 rounded-full bg-ok p-1 text-card" strokeWidth={3} />
        Your seat is held until 18:00
      </p>
      <div className="absolute top-[132px] left-10 flex h-[200px] w-[720px] rounded-lg bg-wash">
        <div className="flex flex-1 flex-col justify-between p-6">
          <p className="flex items-center justify-between text-[34px]/[40px] font-medium tabular-nums">08:40 <ArrowRightIcon className="size-7 text-ink-3" /> 11:32</p>
          <p className="flex justify-between text-title text-ink-3"><span>Porto Campanhã</span><span>Lisbon Oriente</span></p>
          <p className="flex gap-10 text-title font-medium"><span>Fri 14 Aug</span><span>Coach 4</span><span>Seat 7A</span></p>
        </div>
        <div className="my-5 w-px bg-rule" />
        <div className="flex w-[200px] flex-col justify-center gap-1 p-6">
          <span className="text-label text-ink-3">Total</span>
          <span className="text-figure font-medium tabular-nums">€24.50</span>
        </div>
      </div>
      <span className={cn(INK_BUTTON, "absolute top-[356px] left-[600px] h-12 w-40")}>Pay €24.50</span>
      <p className="absolute top-[370px] left-10 text-label text-ink-3">Nothing is charged until you pay.</p>
    </Page>
  )
}

const URL = "https://haldenrail.example"

export const HALDEN_FRAMES: ComputerFrame[] = [
  { id: "open", label: "Open Halden Rail", url: `${URL}/`, view: <SearchPage /> },
  { id: "to", label: "Press the To field", url: `${URL}/`, view: <SearchPage />, target: TARGET.to, click: true },
  { id: "type", label: "Type Lisbon", url: `${URL}/`, view: <SearchPage focus />, target: TARGET.to },
  { id: "find", label: "Press Find trains", url: `${URL}/`, view: <SearchPage to="Lisbon" />, target: TARGET.find, click: true },
  { id: "choose", label: "Choose the 08:40, the cheapest before noon", url: `${URL}/trains?from=porto&to=lisbon`, view: <ResultsPage />, target: TARGET.choose, click: true },
  { id: "seat", label: "Pick seat 7A, by the window", url: `${URL}/trains/0840/seats`, view: <SeatsPage />, target: TARGET.seat, click: true },
  { id: "next", label: "Press Continue", url: `${URL}/trains/0840/seats`, view: <SeatsPage chosen />, target: TARGET.next, click: true },
  { id: "sign-in", label: "Wait at the sign in page", url: `${URL}/sign-in`, view: <SignInPage /> },
]
export const HALDEN_CHECK: ComputerFrame = { id: "check", label: "Stop at a check for people", url: `${URL}/check`, view: <CheckPage /> }
export const HALDEN_PRIVATE: ComputerFrame = { id: "you", label: "You signed in", url: `${URL}/sign-in`, private: true }
export const HALDEN_HELD: ComputerFrame = { id: "held", label: "Check the held ticket", url: `${URL}/trips/held`, view: <HeldPage /> }
