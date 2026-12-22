"use client"

import * as React from "react"
import { ChevronRightIcon, ExternalLinkIcon, MonitorIcon, MoonIcon, RotateCwIcon, SmartphoneIcon, SquareDashedMousePointerIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type PreviewStatus = "building" | "live" | "failed" | "asleep"
type PreviewDevice = "desktop" | "phone"
type PreviewLog = { level: "error" | "warn"; text: string }

/** An element the person picked in the page. Every field comes from the page, so treat it as text and nothing more. */
type PreviewElement = { selector: string; tag: string; text: string }

type PreviewSandboxToken = "allow-forms" | "allow-modals" | "allow-popups" | "allow-downloads" | "allow-same-origin"

const STATUS: Record<PreviewStatus, { label: string; icon: Status }> = {
  building: { label: "Building", icon: "running" },
  live: { label: "Live", icon: "done" },
  failed: { label: "Build failed", icon: "failed" },
  asleep: { label: "Asleep", icon: "queued" },
}

const DESKTOP = 1024
const MAX_LOGS = 50
const CHANNEL = "poteto-preview"

/** Reports console errors and handles element picking. Added to `srcDoc` for you. For `src`, put it in a script tag of the app in development. */
const PREVIEW_BRIDGE = `(()=>{
const post=(m)=>parent.postMessage({source:"${CHANNEL}",...m},"*");
const words=(a)=>a.map((v)=>v instanceof Error?v.message:typeof v==="object"?JSON.stringify(v):String(v)).join(" ");
for(const level of ["error","warn"]){const old=console[level];console[level]=(...a)=>{try{post({type:"log",level,text:words(a)})}catch{}old.apply(console,a)}}
addEventListener("error",(e)=>post({type:"log",level:"error",text:e.message||"A file did not load"}));
addEventListener("unhandledrejection",(e)=>post({type:"log",level:"error",text:words([e.reason])}));
let on=false,box;
const path=(el)=>{const p=[];while(el&&el!==document.body&&p.length<6){if(el.id){p.unshift("#"+CSS.escape(el.id));break}const same=[...el.parentElement.children].filter((c)=>c.tagName===el.tagName);p.unshift(el.tagName.toLowerCase()+(same.length>1?":nth-of-type("+(same.indexOf(el)+1)+")":""));el=el.parentElement}return p.join(" > ")||"body"};
const show=(el)=>{if(!box){box=document.createElement("div");box.style.cssText="position:fixed;z-index:2147483647;pointer-events:none;border-radius:4px;box-shadow:0 0 0 2px #0d99ff,0 0 0 9999px rgba(13,153,255,.08);transition:all 80ms";document.documentElement.append(box)}const r=el.getBoundingClientRect();Object.assign(box.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"})};
const set=(v)=>{on=v;document.documentElement.style.cursor=v?"crosshair":"";if(!v&&box){box.remove();box=null}};
const pick=(el)=>{const m={type:"picked",selector:path(el),tag:el.tagName.toLowerCase(),text:(el.innerText||el.alt||"").trim().slice(0,80)};set(false);post(m)};
addEventListener("pointermove",(e)=>on&&e.target instanceof Element&&show(e.target),true);
addEventListener("focusin",(e)=>on&&e.target instanceof Element&&show(e.target),true);
for(const t of ["pointerdown","mousedown","pointerup","mouseup"])addEventListener(t,(e)=>{if(on){e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener("click",(e)=>{if(!on||!(e.target instanceof Element))return;e.preventDefault();e.stopImmediatePropagation();pick(e.target)},true);
addEventListener("keydown",(e)=>{if(!on)return;if(e.key==="Escape"){set(false);post({type:"cancelled"})}if(e.key==="Enter"){e.preventDefault();e.stopImmediatePropagation();pick(document.activeElement||document.body)}},true);
addEventListener("message",(e)=>{if(e.source===parent&&e.data&&e.data.source==="${CHANNEL}-host")set(!!e.data.pick)});
post({type:"ready"})})()`

/**
 * The sandbox for a preview. Scripts always run.
 * `allow-same-origin` next to scripts lets a page on our own origin remove its sandbox, so it is dropped unless the page is known to be somewhere else.
 */
function previewSandbox(tokens: PreviewSandboxToken[], src: string | undefined, hostOrigin: string | null) {
  const elsewhere = !!src && !!hostOrigin && URL.canParse(src) && /^https?:$/.test(new URL(src).protocol) && new URL(src).origin !== hostOrigin
  return ["allow-scripts", ...new Set(tokens.filter((token) => token !== "allow-same-origin" || elsewhere))].join(" ")
}

const clip = (value: unknown, length: number) => (typeof value === "string" ? value.slice(0, length) : "")
const subscribeNever = () => () => {}

type WebPreviewProps = Omit<React.ComponentProps<"section">, "title" | "children"> & {
  /** Address of the running app. During a failed build, keep passing the last one that worked. */
  src?: string
  /** The app as one HTML document, when nothing serves it. */
  srcDoc?: string
  /** What to show as the address. Defaults to `src`. */
  address?: string
  status: PreviewStatus
  /** The build step, such as "Installing packages". */
  step?: string
  /** Output of the failed build. */
  buildError?: string
  /** Messages from outside the page, such as the server log. Page errors are collected for you. */
  logs?: PreviewLog[]
  device?: PreviewDevice
  defaultDevice?: PreviewDevice
  onDeviceChange?: (device: PreviewDevice) => void
  /** Extra sandbox rights on top of scripts. */
  sandbox?: PreviewSandboxToken[]
  /** Receives every current problem as text, ready to send to the agent. */
  onFix?: (problems: string) => void
  /** Adds the picker. Receives the element and what the person wants changed. */
  onEdit?: (element: PreviewElement, request: string) => void
  onWake?: () => void
  onReload?: () => void
  /** Height of the page area in px. */
  height?: number
  stroke?: boolean
}

function WebPreview({
  src,
  srcDoc,
  address = src,
  status,
  step,
  buildError,
  logs = [],
  device: deviceProp,
  defaultDevice = "desktop",
  onDeviceChange,
  sandbox = [],
  onFix,
  onEdit,
  onWake,
  onReload,
  height = 400,
  stroke = true,
  className,
  ...props
}: WebPreviewProps) {
  const frameRef = React.useRef<HTMLIFrameElement>(null)
  const rootRef = React.useRef<HTMLElement>(null)
  const pickRef = React.useRef<HTMLButtonElement>(null)
  // The frame is drawn in the browser only, so no early message is missed and our own origin is known.
  const origin = React.useSyncExternalStore(subscribeNever, () => location.origin, () => null)
  const [run, setRun] = React.useState(0)
  const [inner, setInner] = React.useState<PreviewDevice>(defaultDevice)
  const [caught, setCaught] = React.useState<{ page: string; logs: PreviewLog[] }>({ page: "", logs: [] })
  const [picking, setPicking] = React.useState(false)
  const [picked, setPicked] = React.useState<PreviewElement | null>(null)
  const [request, setRequest] = React.useState("")

  const device = deviceProp ?? inner
  const hasPage = (src !== undefined || srcDoc !== undefined) && status !== "asleep"
  const rights = previewSandbox(sandbox, srcDoc === undefined ? src : undefined, origin)
  // A page without allow-same-origin reports the origin "null".
  const pageOrigin = rights.includes("allow-same-origin") && src ? new URL(src).origin : "null"
  // Sandbox rules and content are read when a frame loads, so a change of either starts a new one.
  const page = `${run} ${rights} ${srcDoc ?? src}`
  const all = [...(caught.page === page ? caught.logs : []), ...logs]
  const errors = all.filter((log) => log.level === "error")
  const failed = status === "failed"

  // An opaque origin cannot be named as a target. The message only says whether picking is on.
  const setPick = (on: boolean) => {
    setPicking(on)
    frameRef.current?.contentWindow?.postMessage({ source: `${CHANNEL}-host`, pick: on }, pageOrigin === "null" ? "*" : pageOrigin)
  }

  const receive = React.useEffectEvent((event: MessageEvent) => {
    const frame = frameRef.current?.contentWindow
    if (!frame || event.source !== frame || event.origin !== pageOrigin) return
    const data = event.data as Record<string, unknown> | null
    if (typeof data !== "object" || data?.source !== CHANNEL) return
    if (data.type === "ready") {
      if (picking) setPick(true)
    } else if (data.type === "log" && (data.level === "error" || data.level === "warn")) {
      const log: PreviewLog = { level: data.level, text: clip(data.text, 500) }
      setCaught((prev) => ({ page, logs: [...(prev.page === page ? prev.logs : []), log].slice(-MAX_LOGS) }))
    } else if (data.type === "cancelled" && picking) {
      setPicking(false)
      pickRef.current?.focus()
    } else if (data.type === "picked" && picking) {
      setPicking(false)
      setPicked({ selector: clip(data.selector, 300), tag: clip(data.tag, 40), text: clip(data.text, 80) })
    }
  })

  React.useLayoutEffect(() => {
    window.addEventListener("message", receive)
    return () => window.removeEventListener("message", receive)
  }, [])

  const reload = () => {
    setRun((value) => value + 1)
    setPicking(false)
    onReload?.()
  }
  // For buttons that go away or turn off with the press, which would drop the focus.
  const focusRoot = () => rootRef.current?.focus({ preventScroll: true })
  const closeEdit = () => {
    setPicked(null)
    setRequest("")
    pickRef.current?.focus()
  }

  // The same message many times over is one line with a count.
  const grouped = [...Map.groupBy(all, (log) => `${log.level} ${log.text}`).values()].map((group) => ({ ...group[0], count: group.length }))
  const problems = [failed && `Build failed:\n${buildError ?? "No output"}`, ...grouped.filter((log) => log.level === "error").map((log) => `Page error${log.count > 1 ? `, ${log.count} times` : ""}: ${log.text}`)].filter(Boolean).join("\n\n")
  const openable = src && URL.canParse(src) && /^https?:$/.test(new URL(src).protocol) ? src : null
  const { label, icon } = STATUS[status]
  const stale = hasPage && (status === "building" || failed)
  const summary = failed ? "Build failed" : errors.length ? `${errors.length} page ${errors.length === 1 ? "error" : "errors"}` : grouped.length ? `${grouped.length} ${grouped.length === 1 ? "warning" : "warnings"}` : ""

  return (
    <section ref={rootRef} tabIndex={-1} data-slot="web-preview" data-status={status} aria-label={`Preview${address ? ` of ${address}` : ""}`} className={cn("@container flex w-full min-w-0 flex-col rounded-lg bg-card p-1.5 text-card-foreground outline-none focus-visible:shadow-focus", stroke && "shadow-ring", className)} {...props}>
      <div className="flex min-w-0 items-center gap-1 pb-1.5">
        <Button variant="ghost" size="icon-sm" aria-label="Reload the page" disabled={!hasPage} onClick={reload} className="text-ink-3 hover:text-foreground"><RotateCwIcon /></Button>
        <div className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-wash px-2.5 text-caption font-medium">
          <span role="status" className="inline-flex shrink-0 items-center gap-1.5"><StatusIcon aria-hidden status={icon} className="size-3.5" />{status === "building" && step ? <span className="@max-sm:sr-only">{step}</span> : label}</span>
          {address && <span dir="ltr" className="ms-1 min-w-0 truncate text-ink-3 @max-sm:hidden">{address.replace(/^https?:\/\//, "")}</span>}
        </div>
        {onEdit && (
          <Toggle ref={pickRef} size="sm" aria-label="Pick an element to change" pressed={picking} disabled={!hasPage || stale} onPressedChange={(on) => { setPicked(null); setPick(on) }} className="px-0 text-ink-3 data-pressed:text-pick">
            <SquareDashedMousePointerIcon />
          </Toggle>
        )}
        <ToggleGroup aria-label="Width" size="sm" value={[device]} onValueChange={([next]) => { if (!next) return; setInner(next as PreviewDevice); onDeviceChange?.(next as PreviewDevice) }}>
          <ToggleGroupItem value="desktop" aria-label="Desktop"><MonitorIcon /></ToggleGroupItem>
          <ToggleGroupItem value="phone" aria-label="Phone"><SmartphoneIcon /></ToggleGroupItem>
        </ToggleGroup>
        {openable && <a href={openable} target="_blank" rel="noopener noreferrer" aria-label="Open in a new tab" className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "text-ink-3 hover:text-foreground")}><ExternalLinkIcon /></a>}
      </div>

      {/* A scaled down desktop page is short, so a narrow panel does not keep the full height for it. */}
      <div
        className="@container relative flex justify-center overflow-hidden rounded-md bg-wash transition-[height] duration-[420ms] ease-fold motion-reduce:transition-none"
        style={{ height: device === "desktop" ? `min(${height}px, max(240px, 70cqw))` : height }}
      >
        {hasPage && origin ? (
          <div
            data-device={device}
            style={{ "--fit": `min(1, tan(atan2(100cqw, ${DESKTOP}px)))` } as React.CSSProperties}
            className={cn("h-full shrink-0 overflow-hidden transition-[width,padding] duration-[420ms] ease-fold motion-reduce:transition-none", device === "phone" ? "w-[min(375px,100%)] @md:py-3" : "w-full")}
          >
            <iframe
              key={page}
              ref={frameRef}
              title={`Page${address ? ` at ${address}` : ""}`}
              sandbox={rights}
              allow=""
              referrerPolicy="no-referrer"
              {...(srcDoc !== undefined ? { srcDoc: `<!doctype html><script>${PREVIEW_BRIDGE}</script>${srcDoc}` } : { src })}
              className={cn(
                "block origin-top-left border-0 bg-card",
                device === "phone" ? "size-full @md:rounded-md @md:shadow-ring" : "h-[calc(100%/var(--fit))] w-[calc(100%/var(--fit))] [transform:scale(var(--fit))]"
              )}
            />
          </div>
        ) : (
          <div className="m-auto flex flex-col items-center gap-1 p-6 text-center">
            {status === "asleep" ? <MoonIcon aria-hidden className="mb-1 size-5 text-ink-3" /> : <StatusIcon aria-hidden status={icon} className="mb-1 size-5" />}
            <p className="text-label font-medium">{status === "asleep" ? "The app is asleep" : failed ? "Nothing to show yet" : (step ?? label)}</p>
            <p className="text-ui font-normal text-pretty text-ink-3">{status === "asleep" ? "It stops after a while without visitors." : failed ? "The first build did not finish." : "The page shows up here once it runs."}</p>
            {status === "asleep" && onWake && <Button size="sm" onClick={() => { focusRoot(); onWake() }} className="mt-3">Wake it up</Button>}
          </div>
        )}
        {stale && (
          <p className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-caption font-medium whitespace-nowrap text-primary-foreground">{failed ? "Last version that worked" : "Previous version"}</p>
        )}
        <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", picking ? "shadow-[inset_0_0_0_2.5px_var(--pt-pick)]" : "shadow-ring-inset")} />
      </div>

      {(picking || picked) && (
        <form
          className="flex min-w-0 flex-col gap-2 px-2.5 pt-2.5 pb-1.5 @md:flex-row @md:items-center"
          onKeyDown={(event) => event.key === "Escape" && closeEdit()}
          onSubmit={(event) => {
            event.preventDefault()
            if (!picked || !request.trim()) return
            onEdit?.(picked, request.trim())
            closeEdit()
            focusRoot()
          }}
        >
          <p role="status" className={cn("min-w-0 text-ui font-medium", picked && "truncate @md:max-w-2/5")}>
            {picked ? <><span className="font-mono text-pick">{picked.tag}</span> {picked.text.replace(/\s+/g, " ")}</> : "Press the part of the page you want to change"}
          </p>
          {picked ? (
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Input autoFocus aria-label="What should change" placeholder="What should change?" value={request} onChange={(event) => setRequest(event.target.value)} className="min-w-0 flex-1 rounded-full" />
              <Button type="submit" disabled={!request.trim()}>Ask</Button>
              <Button variant="ghost" size="icon-sm" aria-label="Cancel" onClick={closeEdit} className="text-ink-3"><XIcon /></Button>
            </div>
          ) : (
            <Button variant="secondary" size="sm" className="self-start @md:ms-auto" onClick={() => { setPick(false); pickRef.current?.focus() }}>Cancel</Button>
          )}
        </form>
      )}

      {/* The status next to the address already announces a failed build. */}
      <p role="status" className="sr-only">{failed ? "" : summary}</p>
      {summary && !picking && !picked && (
        <Collapsible>
          <div className="flex min-h-11 min-w-0 items-center gap-2 px-1 pt-1.5">
            <CollapsibleTrigger className="group/logs flex h-7 min-w-0 items-center gap-2 rounded-full px-2 text-ui font-medium hover:bg-wash">
              <StatusIcon aria-hidden status={failed || errors.length ? "failed" : "warning"} />
              <span className="truncate tabular-nums">{summary}</span>
              <ChevronRightIcon aria-hidden className="size-3.5 shrink-0 text-ink-3 transition-[rotate] duration-[260ms] ease-out-soft group-data-[panel-open]/logs:rotate-90 motion-reduce:transition-none" />
            </CollapsibleTrigger>
            {onFix && problems && <Button size="sm" className="ms-auto me-1 shrink-0" disabled={status === "building"} onClick={() => { focusRoot(); onFix(problems) }}>Ask agent to fix</Button>}
          </div>
          <CollapsibleContent>
            <div tabIndex={0} role="group" aria-label="Problems" className="mx-1 mt-1 mb-1 flex max-h-40 flex-col gap-2 overflow-y-auto rounded-sm bg-wash-faint p-3 font-mono text-caption/[18px] font-normal outline-none focus-visible:shadow-focus">
              {failed && <p className="wrap-anywhere whitespace-pre-wrap text-destructive-ink">{buildError ?? "The build ended without output."}</p>}
              {grouped.map((log) => (
                <p key={`${log.level} ${log.text}`} className="flex gap-3">
                  <span className={cn("min-w-0 flex-1 wrap-anywhere", log.level === "error" ? "text-destructive-ink" : "text-foreground")}><span className="sr-only">{log.level}: </span>{log.text}</span>
                  {log.count > 1 && <span className="shrink-0 text-ink-3 tabular-nums">{log.count} times</span>}
                </p>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </section>
  )
}

export { WebPreview, PREVIEW_BRIDGE, previewSandbox }
export type { WebPreviewProps, PreviewStatus, PreviewDevice, PreviewElement, PreviewLog, PreviewSandboxToken }
