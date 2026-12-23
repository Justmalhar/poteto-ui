"use client"

import * as React from "react"
import { AppWindowIcon, ChevronDownIcon, ExternalLinkIcon, KeyRoundIcon, RotateCwIcon, ShieldIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ToolApproval } from "@/components/ai/tool-approval"
import { AnswerCard, AnswerCardBody, AnswerCardHeader } from "@/components/generative/answer-card"

/** The permissions an MCP App can declare. */
type AppPermission = "camera" | "microphone" | "geolocation" | "clipboardWrite"

/** Extra sandbox rights. `allow-same-origin` and top navigation are left out on purpose. */
type AppSandboxToken = "allow-forms" | "allow-modals" | "allow-downloads"

/** Addresses the app may reach, as declared in `_meta.ui.csp`. Nothing is reachable without it. */
type AppCsp = { connectDomains?: string[]; resourceDomains?: string[]; frameDomains?: string[] }

type AppToolCall = { name: string; arguments: Record<string, unknown> }

const PROTOCOL = "2026-01-26"
const MAX_WAITING = 3
const MAX_HEIGHT = 4000

const PERMISSION: Record<AppPermission, { feature: string; label: string }> = {
  camera: { feature: "camera", label: "your camera" },
  microphone: { feature: "microphone", label: "your microphone" },
  geolocation: { feature: "geolocation", label: "your location" },
  clipboardWrite: { feature: "clipboard-write", label: "your clipboard" },
}

// Runs before any code of the app. It reports what the policy blocked and a crash before the start.
const REPORTER = `(()=>{const t=(method,params)=>parent.postMessage({jsonrpc:"2.0",method,params},"*");addEventListener("securitypolicyviolation",e=>t("poteto/blocked",{uri:e.blockedURI}));addEventListener("error",()=>t("poteto/error",{}))})()`

const DOMAIN = /^(https|wss):\/\/(\*\.)?[a-z0-9.-]+(:\d+)?$/i

/** The content policy of an app. Domains that could smuggle in another rule are dropped. */
function appPolicy(csp: AppCsp = {}) {
  const list = (domains: string[] = []) => domains.filter((domain) => DOMAIN.test(domain)).join(" ")
  const resources = list(csp.resourceDomains)
  return [
    "default-src 'none'",
    `script-src 'unsafe-inline' ${resources}`,
    `style-src 'unsafe-inline' ${resources}`,
    `font-src data: ${resources}`,
    `img-src data: blob: ${resources}`,
    `media-src data: blob: ${resources}`,
    `connect-src ${list(csp.connectDomains) || "'none'"}`,
    `frame-src ${list(csp.frameDomains) || "'none'"}`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ")
}

const withPolicy = (policy: string, rest: string) => `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}">${rest}`

/** The app with its policy in front, ready for a frame. */
function buildAppDocument(html: string, csp?: AppCsp) {
  return withPolicy(appPolicy(csp), `<script>${REPORTER}</script>${html}`)
}

/**
 * Puts the app one frame deeper, inside a page of ours that only passes messages along.
 * A page cannot forbid itself to navigate, so an app could carry data out by opening an address.
 * The policy of the page around it can: frame-src stops the request before it is sent.
 */
function buildShell(document: string, csp: AppCsp | undefined, sandbox: string, allow: string) {
  const text = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c")
  return withPolicy(
    appPolicy(csp),
    `<style>html,body{margin:0;height:100%;overflow:hidden}iframe{display:block;width:100%;height:100%;border:0}</style><body><script>(()=>{const f=document.createElement("iframe");f.sandbox=${text(sandbox)};f.allow=${text(allow)};f.srcdoc=${text(document)};addEventListener("message",e=>{if(e.source===parent)f.contentWindow.postMessage(e.data,"*");else if(e.source===f.contentWindow)parent.postMessage(e.data,"*")});addEventListener("securitypolicyviolation",e=>{if(e.effectiveDirective==="frame-src")parent.postMessage({jsonrpc:"2.0",method:"poteto/leaving"},"*")});document.body.append(f)})()</script>`
  )
}

function readLink(value: unknown) {
  if (typeof value !== "string" || !URL.canParse(value)) return null
  const url = new URL(value)
  return url.protocol === "https:" && !url.username && !url.password ? { href: url.href, host: url.host } : null
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)

const subscribeNever = () => () => {}

function hostContext(root: HTMLElement) {
  const style = getComputedStyle(root)
  const read = (name: string) => style.getPropertyValue(name).trim() || undefined
  return {
    theme: style.colorScheme === "dark" ? "dark" : "light",
    displayMode: "inline",
    availableDisplayModes: ["inline"],
    styles: {
      variables: {
        "--color-background-primary": read("--card"),
        "--color-background-secondary": read("--secondary"),
        "--color-text-primary": read("--foreground"),
        "--color-text-secondary": read("--muted-foreground"),
        "--color-border-primary": read("--border"),
        "--font-sans": style.fontFamily,
      },
    },
  }
}

function Notice({ icon, children, actions }: { icon: React.ReactNode; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div role="status" className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-sm bg-wash-faint py-2 ps-3 pe-2">
      <span className="flex min-h-7 min-w-0 flex-1 basis-48 items-center gap-2 text-ui font-medium [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-3">
        {icon}
        <span className="min-w-0 text-pretty wrap-anywhere">{children}</span>
      </span>
      {actions && <span className="flex shrink-0 items-center gap-1.5">{actions}</span>}
    </div>
  )
}

type AppFrameProps = Omit<React.ComponentProps<"section">, "title" | "children"> & {
  title: string
  /** The server the interface came from. It is always named, because the app draws everything inside the frame. */
  server: { name: string; icon?: React.ReactNode }
  /** The HTML of the `ui://` resource. Leave it out while it loads. */
  html?: string
  csp?: AppCsp
  /** Rights the app declared. Each one waits for a yes. */
  permissions?: AppPermission[]
  sandbox?: AppSandboxToken[]
  /** Address of an MCP Apps sandbox proxy on another origin. Browsers give camera, microphone and location only to a frame with an origin. */
  proxy?: string
  toolInput?: Record<string, unknown>
  toolResult?: unknown
  /** Runs a tool the app asked for. What it returns goes back to the app. */
  onToolCall?: (call: AppToolCall) => Promise<unknown>
  /** Return false for calls that may run without asking. */
  needsApproval?: (call: AppToolCall) => boolean
  onPermission?: (permissions: AppPermission[], allowed: boolean) => void
  /** Room kept while loading, so the thread does not jump. */
  height?: number
  /** Taller apps scroll inside the frame until someone asks for all of it. */
  maxHeight?: number
  /** A problem your app found, such as a resource that did not load. */
  error?: string
  onReload?: () => void
}

/** `turn` is ours. The app picks `id`, and may use one twice. */
type Waiting = AppToolCall & { id: string | number; turn: number }
type Phase = "loading" | "ready" | "crashed" | "left"

const PROBLEM: Partial<Record<Phase, string>> = {
  crashed: "This app stopped before it could start.",
  left: "This app tried to open another page in its place, so it was closed.",
}

function AppFrame({
  title,
  server,
  html,
  csp,
  permissions = [],
  sandbox = [],
  proxy,
  toolInput,
  toolResult,
  onToolCall,
  needsApproval = () => true,
  onPermission,
  height = 240,
  maxHeight = 480,
  error,
  onReload,
  className,
  ...props
}: AppFrameProps) {
  const frameId = React.useId()
  const rootRef = React.useRef<HTMLElement>(null)
  const frameRef = React.useRef<HTMLIFrameElement>(null)
  const approvalRef = React.useRef<HTMLDivElement>(null)
  const started = React.useRef(false)
  // The frame is drawn in the browser only, so the listener is in place before the app says hello.
  const origin = React.useSyncExternalStore(subscribeNever, () => location.origin, () => null)
  const [run, setRun] = React.useState(0)
  const [phase, setPhase] = React.useState<Phase>("loading")
  const [content, setContent] = React.useState(height)
  const [expanded, setExpanded] = React.useState(false)
  const [blocked, setBlocked] = React.useState<string[]>([])
  const [calls, setCalls] = React.useState<Waiting[]>([])
  const turns = React.useRef(0)
  const [link, setLink] = React.useState<{ id: string | number; href: string; host: string } | null>(null)
  const [decided, setDecided] = React.useState<boolean | null>(null)

  const proxyOrigin = proxy && URL.canParse(proxy) ? new URL(proxy).origin : null
  // A proxy on our own origin could reach into this page, so it is refused.
  const proxyProblem = proxy !== undefined && (!proxyOrigin || proxyOrigin === origin) ? "This app needs a sandbox on a separate address." : undefined
  const usable = permissions.filter((permission) => proxyOrigin || permission === "clipboardWrite")
  const unavailable = permissions.filter((permission) => !usable.includes(permission))
  const granted = decided ? usable : []
  const problem = error ?? proxyProblem ?? PROBLEM[phase]
  const document = React.useMemo(() => (html === undefined ? undefined : buildAppDocument(html, csp)), [html, csp])

  const rights = ["allow-scripts", ...(proxyOrigin ? ["allow-same-origin"] : []), ...sandbox].join(" ")
  const allow = granted.map((permission) => `${PERMISSION[permission].feature} ${proxyOrigin ?? "*"}`).join("; ")

  // An inline frame has no origin to name, so "*" is the only target the browser accepts. The window itself is ours.
  const post = (message: Record<string, unknown>) => frameRef.current?.contentWindow?.postMessage({ jsonrpc: "2.0", ...message }, proxyOrigin ?? "*")
  const reply = (id: string | number, result: unknown) => post({ id, result })
  const refuse = (id: string | number, message: string, code = -32000) => post({ id, error: { code, message } })

  const runCall = async (call: Waiting) => {
    // A frame that was reloaded in the meantime must not get the answer to an old question.
    const target = frameRef.current
    try {
      const result = (await onToolCall?.({ name: call.name, arguments: call.arguments })) ?? { content: [] }
      if (frameRef.current === target) reply(call.id, result)
    } catch (reason) {
      if (frameRef.current === target) refuse(call.id, reason instanceof Error ? reason.message : "The tool failed.")
    }
    // The approval card leaves with the call. Focus stays on the card, unless the person moved on.
    if (approvalRef.current?.contains(window.document.activeElement)) rootRef.current?.focus({ preventScroll: true })
    setCalls((prev) => prev.filter((entry) => entry !== call))
  }

  const reload = () => {
    started.current = false
    setPhase("loading")
    setBlocked([])
    setCalls([])
    setLink(null)
    setRun((value) => value + 1)
  }

  const receive = React.useEffectEvent((event: MessageEvent) => {
    const frame = frameRef.current
    if (!frame?.contentWindow || event.source !== frame.contentWindow || event.origin !== (proxyOrigin ?? "null")) return
    const message: unknown = event.data
    if (!isRecord(message) || message.jsonrpc !== "2.0" || typeof message.method !== "string") return
    const params = isRecord(message.params) ? message.params : {}
    const id = typeof message.id === "string" || typeof message.id === "number" ? message.id : null

    switch (message.method) {
      case "ui/notifications/sandbox-proxy-ready":
        if (proxyOrigin) post({ method: "ui/notifications/sandbox-resource-ready", params: { html: document, csp, permissions: Object.fromEntries(granted.map((permission) => [permission, {}])) } })
        return
      case "ui/initialize":
        if (id === null || !rootRef.current) return
        return void reply(id, {
          protocolVersion: PROTOCOL,
          hostInfo: { name: "poteto-ui", version: "1.0.0" },
          hostCapabilities: { openLinks: {}, ...(onToolCall && { serverTools: {} }), sandbox: { permissions: Object.fromEntries(granted.map((permission) => [permission, {}])) } },
          hostContext: { ...hostContext(rootRef.current), containerDimensions: { width: frame.clientWidth, maxHeight } },
        })
      case "ui/notifications/initialized":
        started.current = true
        setPhase("ready")
        if (toolInput) post({ method: "ui/notifications/tool-input", params: { arguments: toolInput } })
        if (toolResult !== undefined) post({ method: "ui/notifications/tool-result", params: toolResult })
        return
      case "ui/notifications/size-changed":
        if (typeof params.height === "number" && Number.isFinite(params.height)) setContent(Math.min(MAX_HEIGHT, Math.max(48, Math.ceil(params.height))))
        return
      case "ui/open-link": {
        if (id === null) return
        const next = readLink(params.url)
        if (!next) return refuse(id, "Only https links can be opened.")
        if (link) return refuse(id, "Another link is waiting.")
        return setLink({ id, ...next })
      }
      case "tools/call": {
        if (id === null) return
        if (!onToolCall) return refuse(id, "This app cannot call tools here.", -32601)
        if (typeof params.name !== "string" || !params.name || params.name.length > 128) return refuse(id, "The tool name is not valid.", -32602)
        if (calls.length >= MAX_WAITING) return refuse(id, "Too many calls are waiting.")
        const call: Waiting = { id, turn: turns.current++, name: params.name, arguments: isRecord(params.arguments) ? params.arguments : {} }
        if (!needsApproval({ name: call.name, arguments: call.arguments })) return void runCall(call)
        return setCalls((prev) => [...prev, call])
      }
      case "ui/request-display-mode":
        // The app stays in the thread. Only the person can make it larger.
        return id === null ? undefined : void reply(id, { mode: "inline" })
      case "ping":
        return id === null ? undefined : void reply(id, {})
      case "poteto/blocked": {
        const uri = typeof params.uri === "string" ? params.uri : ""
        const name = URL.canParse(uri) ? new URL(uri).host.slice(0, 80) : ""
        if (name) setBlocked((prev) => (prev.includes(name) || prev.length >= 20 ? prev : [...prev, name]))
        return
      }
      case "poteto/error":
        // An error after the start is the app's own business. Before it, nothing will ever show up.
        if (!started.current) setPhase((prev) => (prev === "left" ? prev : "crashed"))
        return
      case "poteto/leaving":
        return setPhase("left")
      default:
        if (id !== null) refuse(id, "Not supported.", -32601)
    }
  })

  const themeChanged = React.useEffectEvent(() => {
    if (started.current && rootRef.current) post({ method: "ui/notifications/host-context-changed", params: hostContext(rootRef.current) })
  })
  const sendResult = React.useEffectEvent(() => {
    if (started.current && toolResult !== undefined) post({ method: "ui/notifications/tool-result", params: toolResult })
  })

  React.useLayoutEffect(() => {
    window.addEventListener("message", receive)
    const observer = new MutationObserver(themeChanged)
    observer.observe(window.document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    return () => {
      window.removeEventListener("message", receive)
      observer.disconnect()
    }
  }, [])

  React.useEffect(() => sendResult(), [toolResult])

  const loading = phase === "loading"
  const tall = content > maxHeight
  const shown = loading ? height : tall && !expanded ? maxHeight : content
  const names = (list: AppPermission[]) => list.map((permission) => PERMISSION[permission].label).join(" and ")
  const answer = (allowed: boolean) => {
    setDecided(allowed)
    onPermission?.(usable, allowed)
    // Rights are read once, when the frame loads.
    if (allowed) reload()
    rootRef.current?.focus({ preventScroll: true })
  }
  const settleLink = (opened: boolean) => {
    if (link) {
      if (opened) reply(link.id, {})
      else refuse(link.id, "The person did not open the link.")
    }
    setLink(null)
    rootRef.current?.focus({ preventScroll: true })
  }

  return (
    <AnswerCard
      ref={rootRef}
      tabIndex={-1}
      data-slot="app-frame"
      data-phase={problem ? "error" : phase}
      aria-label={`${title}, an app from ${server.name}`}
      aria-busy={(!problem && loading) || undefined}
      state={problem ? "error" : "ready"}
      error={problem}
      onRetry={() => {
        reload()
        onReload?.()
      }}
      className={cn("gap-3 outline-none focus-visible:shadow-focus", className)}
      {...props}
    >
      <AnswerCardHeader
        icon={server.icon ?? <AppWindowIcon />}
        title={title}
        source={`App from ${server.name}`}
        action={
          !problem && (
            <Button variant="ghost" size="icon-sm" aria-label="Reload the app" onClick={() => { reload(); onReload?.() }} className="-mr-1 text-ink-3 hover:text-foreground">
              <RotateCwIcon />
            </Button>
          )
        }
      />
      <AnswerCardBody className="gap-3">
        <div className="relative overflow-hidden rounded-sm transition-[height] duration-[260ms] ease-out-soft motion-reduce:transition-none" style={{ height: shown }}>
          {loading && <Skeleton className="absolute inset-0 rounded-sm" />}
          {origin && document !== undefined && (
            <iframe
              key={run}
              id={frameId}
              ref={frameRef}
              title={`${title}, from ${server.name}`}
              // An inline app gets no origin at all. A proxy sits on another origin, so it may keep its own.
              sandbox={rights}
              allow={allow}
              referrerPolicy="no-referrer"
              {...(proxyOrigin ? { src: proxy } : { srcDoc: buildShell(document, csp, rights, allow) })}
              // An app that never says hello still shows once it has loaded. A proxy loads before its app does.
              onLoad={() => setPhase((prev) => (prev === "loading" && !proxyOrigin ? "ready" : prev))}
              className={cn("block size-full border-0 transition-opacity duration-[220ms] focus-visible:shadow-focus motion-reduce:transition-none", loading && "opacity-0")}
            />
          )}
        </div>
        {tall && !loading && (
          <Button variant="secondary" size="sm" aria-expanded={expanded} aria-controls={frameId} onClick={() => setExpanded((value) => !value)} className="self-center">
            {expanded ? "Show less" : "Show the whole app"}
            <ChevronDownIcon data-icon="inline-end" aria-hidden className={cn("transition-[rotate] duration-[260ms] ease-out-soft motion-reduce:transition-none", expanded && "rotate-180")} />
          </Button>
        )}
        {calls[0] && (
          <div ref={approvalRef}>
            <ToolApproval
              key={calls[0].turn}
              name={calls[0].name}
              description={`Asked by ${server.name}`}
              command={JSON.stringify(calls[0].arguments, null, 2)}
              approveLabel="Allow"
              onApprove={() => void runCall(calls[0])}
              onDeny={() => {
                const call = calls[0]
                refuse(call.id, "The person said no.")
                setCalls((prev) => prev.filter((entry) => entry !== call))
                rootRef.current?.focus({ preventScroll: true })
              }}
              className="rounded-sm p-3"
            />
          </div>
        )}
        {link && (
          <Notice
            icon={<ExternalLinkIcon aria-hidden />}
            actions={
              <>
                <Button variant="ghost" size="sm" onClick={() => settleLink(false)}>Stay here</Button>
                <a href={link.href} target="_blank" rel="noopener noreferrer" onClick={() => settleLink(true)} className={cn(buttonVariants({ size: "sm" }))}>Open</a>
              </>
            }
          >
            Open <span className="font-semibold">{link.host}</span> in a new tab?
          </Notice>
        )}
        {usable.length > 0 && decided === null && !loading && (
          <Notice
            icon={<KeyRoundIcon aria-hidden />}
            actions={
              <>
                <Button variant="ghost" size="sm" onClick={() => answer(false)}>Not now</Button>
                <Button variant="secondary" size="sm" onClick={() => answer(true)} className="bg-card hover:bg-wash-firm">Allow and reload</Button>
              </>
            }
          >
            Wants to use {names(usable)}
          </Notice>
        )}
        {unavailable.length > 0 && !loading && <Notice icon={<ShieldIcon aria-hidden />}>Cannot use {names(unavailable)} in this chat</Notice>}
        {blocked.length > 0 && (
          <Notice icon={<ShieldIcon aria-hidden />}>
            Blocked from reaching {blocked[0]}
            {blocked.length > 1 && ` and ${blocked.length - 1} more`}
          </Notice>
        )}
      </AnswerCardBody>
    </AnswerCard>
  )
}

export { AppFrame, buildAppDocument }
export type { AppFrameProps, AppPermission, AppSandboxToken, AppCsp, AppToolCall }
