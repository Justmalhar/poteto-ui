"use client"

import * as React from "react"
import { RotateCcwIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

type ShortcutPlatform = "mac" | "windows"

type ShortcutBinding = {
  /** What it does, such as "New chat". */
  label: string
  /** "Mod+Shift+K". Mod is Command on a Mac and Ctrl elsewhere. */
  value: string | null
}

const MODIFIERS = ["Mod", "Ctrl", "Alt", "Shift"] as const

// Glyph, then the word a screen reader says.
const MAC: Record<string, [string, string]> = {
  Mod: ["\u2318", "Command"], Ctrl: ["\u2303", "Control"], Alt: ["\u2325", "Option"], Shift: ["\u21e7", "Shift"],
  Enter: ["\u21b5", "Return"], Backspace: ["\u232b", "Delete"], Delete: ["\u2326", "Forward delete"],
}
const BOTH: Record<string, [string, string]> = {
  Mod: ["Ctrl", "Control"], Ctrl: ["Ctrl", "Control"],
  ArrowUp: ["\u2191", "Up arrow"], ArrowDown: ["\u2193", "Down arrow"], ArrowLeft: ["\u2190", "Left arrow"], ArrowRight: ["\u2192", "Right arrow"],
  Plus: ["+", "Plus"], ",": [",", "Comma"], ".": [".", "Period"], "/": ["/", "Slash"],
}
const MAC_ORDER = ["Ctrl", "Alt", "Shift", "Mod"]

// A page never sees these, or taking them would break the browser.
const RESERVED: Record<string, string> = {
  "Mod+T": "open a tab", "Mod+N": "open a window", "Mod+W": "close the tab", "Mod+R": "reload the page", "Mod+L": "reach the address bar",
  "Mod+Shift+T": "reopen a tab", "Mod+Shift+N": "open a private window", "Mod+Shift+W": "close the window", "Mod+Shift+R": "reload the page",
  F5: "reload the page", F11: "go full screen", F12: "open developer tools",
}
const RESERVED_ON: Record<ShortcutPlatform, Record<string, string>> = {
  mac: { "Mod+Q": "quit the browser", "Mod+H": "hide the window", "Mod+M": "minimize the window", "Mod+Space": "open Spotlight" },
  windows: { "Alt+F4": "close the window", "Alt+ArrowLeft": "go back", "Alt+ArrowRight": "go forward" },
}

const subscribeNever = () => () => {}
const readPlatform = (): ShortcutPlatform => (/Mac|iPhone|iPad/.test(navigator.platform) ? "mac" : "windows")

/** Mac or Windows. The server cannot know, so the first paint says Windows. */
function useShortcutPlatform(override?: ShortcutPlatform) {
  const found = React.useSyncExternalStore(subscribeNever, readPlatform, () => "windows" as const)
  return override ?? found
}

type KeyPress = Pick<KeyboardEvent, "key" | "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">

function modifiersOf(event: KeyPress, platform: ShortcutPlatform) {
  const mac = platform === "mac"
  const held = { Mod: mac ? event.metaKey : event.ctrlKey, Ctrl: mac && event.ctrlKey, Alt: event.altKey, Shift: event.shiftKey }
  return MODIFIERS.filter((name) => held[name])
}

/** The key as it is stored, or null for a modifier on its own. */
function keyOf(event: KeyPress) {
  const { key, code } = event
  if (["Meta", "Control", "Alt", "Shift", "CapsLock", "Fn", "AltGraph", "Process", "Unidentified"].includes(key)) return null
  // Option types a symbol and Shift changes a digit, so those read the physical key.
  const physical = /^(?:Key|Digit)(\w)$/.exec(code)?.[1]
  if (physical && (event.altKey || key === "Dead" || (event.shiftKey && code.startsWith("Digit")))) return physical
  if (key === " ") return "Space"
  if (key === "+") return "Plus"
  return key === "Dead" ? null : key.length === 1 ? key.toUpperCase() : key
}

function readShortcut(event: KeyPress, platform: ShortcutPlatform) {
  const key = keyOf(event)
  return key && [...modifiersOf(event, platform), key].join("+")
}

/** True when the key press is this shortcut. Use it in the handler that runs the action. */
function matchesShortcut(event: KeyPress, value: string | null | undefined, platform: ShortcutPlatform) {
  return !!value && readShortcut(event, platform) === value
}

function partsOf(value: string, platform: ShortcutPlatform) {
  const parts = value.split("+")
  if (platform === "mac") parts.sort((a, b) => (MAC_ORDER.indexOf(a) + 1 || 9) - (MAC_ORDER.indexOf(b) + 1 || 9))
  return parts.map((part) => (platform === "mac" && MAC[part]) || BOTH[part] || ([part, part] as [string, string]))
}
const spoken = (value: string, platform: ShortcutPlatform) => partsOf(value, platform).map(([, word]) => word).join(" ")

type ShortcutKeysProps = React.ComponentProps<typeof KbdGroup> & { value: string; platform?: ShortcutPlatform }

/** Draws a stored shortcut as keycaps, for a settings row, a menu or a cheat sheet. */
function ShortcutKeys({ value, platform: override, className, ...props }: ShortcutKeysProps) {
  const platform = useShortcutPlatform(override)
  return (
    <KbdGroup data-slot="shortcut-keys" className={className} {...props}>
      {partsOf(value, platform).map(([glyph, word]) => (
        <Kbd key={word} className={cn(/[^\w.,/+]/.test(glyph) && "font-sans text-caption")}>
          <span aria-hidden>{glyph}</span>
          <span className="sr-only">{word}</span>
        </Kbd>
      ))}
    </KbdGroup>
  )
}

type ShortcutRecorderProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** What the shortcut does. Names the control. */
  label: string
  value?: string | null
  defaultValue?: string | null
  /** The second argument is the binding that lost its keys, when the person chose to take them over. */
  onValueChange?: (value: string | null, replaced?: ShortcutBinding) => void
  /** The other shortcuts in your app. A clash names the one that has the keys. */
  bindings?: ShortcutBinding[]
  /** Adds a reset button while the keys differ from this. */
  resetValue?: string | null
  /** More keys to refuse, with what they do: { "Mod+K": "open search" }. */
  reserved?: Record<string, string>
  /** Shows and reads keys for one platform instead of the one in use. */
  platform?: ShortcutPlatform
  name?: string
  required?: boolean
  disabled?: boolean
}

function ShortcutRecorder({
  label,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  bindings = [],
  resetValue,
  reserved,
  platform: override,
  name,
  required = false,
  disabled = false,
  id: idProp,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": describedBy,
  ...props
}: ShortcutRecorderProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const platform = useShortcutPlatform(override)
  const button = React.useRef<HTMLButtonElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp === undefined ? inner : valueProp
  const [recording, setRecording] = React.useState(false)
  const [held, setHeld] = React.useState<string[]>([])
  // Keys that belong to something else, waiting for a decision.
  const [pending, setPending] = React.useState<{ value: string; owner: ShortcutBinding } | null>(null)
  const [refused, setRefused] = React.useState("")

  const ownerOf = (keys: string | null) => (keys ? bindings.find((binding) => binding.value === keys && binding.label !== label) : undefined)
  const clash = pending?.owner ?? (recording ? undefined : ownerOf(value))
  const shown = pending?.value ?? value

  const stop = () => {
    setRecording(false)
    setHeld([])
    setRefused("")
  }
  const start = () => {
    setPending(null)
    setRefused("")
    setHeld([])
    setRecording(true)
    // Safari does not focus a pressed button, and the keys arrive through focus.
    button.current?.focus()
  }
  const save = (next: string | null, replaced?: ShortcutBinding) => {
    stop()
    setPending(null)
    setInner(next)
    onValueChange?.(next, replaced)
    button.current?.focus()
  }

  const record = (event: React.KeyboardEvent) => {
    // Tab always leaves and Escape always cancels, so nobody is caught in here.
    if (event.key === "Tab") return stop()
    event.preventDefault()
    event.stopPropagation()
    if (event.key === "Escape") return stop()
    if (event.repeat) return
    const modifiers = modifiersOf(event, platform)
    setHeld(modifiers)
    if (platform === "windows" && event.metaKey) return setRefused("Windows keeps the Windows key for itself")
    const keys = readShortcut(event, platform)
    if (!keys) return setRefused("")
    const strong = modifiers.some((modifier) => modifier !== "Shift")
    if (!strong && keyOf(event)!.length === 1) return setRefused(`Add ${platform === "mac" ? "Command, Control or Option" : "Ctrl or Alt"}, or it would run while someone types`)
    const use = { ...RESERVED, ...RESERVED_ON[platform], ...reserved }[keys]
    if (use) return setRefused(`${spoken(keys, platform)} is taken. Your browser uses it to ${use}`)
    const owner = ownerOf(keys)
    if (!owner) return save(keys)
    stop()
    setPending({ value: keys, owner })
  }

  const message = recording ? refused : clash ? `Also used by ${clash.label}` : ""
  const changed = resetValue !== undefined && value !== resetValue
  const live = recording ? refused || "Recording. Press the new keys, or Escape to cancel." : pending ? `${spoken(pending.value, platform)} is used by ${pending.owner.label}.` : ""

  return (
    <div
      data-slot="shortcut-recorder"
      data-state={recording ? "recording" : clash ? "clash" : value ? "set" : "empty"}
      className={cn("relative flex w-full min-w-0 flex-col gap-1.5", className)}
      {...props}
    >
      <div
        data-slot="shortcut-recorder-control"
        data-invalid={!!clash || (!!ariaInvalid && ariaInvalid !== "false") || undefined}
        className="flex h-9 items-center rounded-sm shadow-ring transition-[background-color,box-shadow] duration-[160ms] ease-out-soft hover:bg-wash-faint has-[>button:disabled]:opacity-50 data-invalid:shadow-[0_0_0_1px_var(--destructive)] has-[>button:first-child:focus-visible]:shadow-focus in-data-[state=recording]:bg-wash in-data-[state=recording]:shadow-[0_0_0_1.5px_var(--foreground)]! motion-reduce:transition-none pointer-coarse:h-11"
      >
        <button
          ref={button}
          id={id}
          type="button"
          disabled={disabled}
          aria-label={recording ? `Recording keys for ${label}` : `${label}: ${shown ? spoken(shown, platform) : "not set"}. Press to change.`}
          aria-describedby={[describedBy, message && `${id}-message`].filter(Boolean).join(" ") || undefined}
          onClick={() => (recording ? stop() : start())}
          onKeyDown={(event) => recording && record(event)}
          onKeyUp={(event) => {
            if (!recording) return
            // Space and Enter press a button on release, which would stop the recording.
            event.preventDefault()
            setHeld(modifiersOf(event, platform))
          }}
          onBlur={() => recording && stop()}
          className="flex h-full min-w-0 flex-1 items-center justify-between gap-2 rounded-[inherit] px-2.5 text-ui font-medium text-foreground outline-none disabled:cursor-not-allowed"
        >
          {recording ? (
            held.length > 0 ? (
              <ShortcutKeys value={held.join("+")} platform={platform} />
            ) : (
              <span className="text-ink-64">Press the new keys</span>
            )
          ) : shown ? (
            <ShortcutKeys value={shown} platform={platform} />
          ) : (
            <span className="text-muted-foreground">Not set</span>
          )}
          <span aria-hidden className="shrink-0 text-caption text-muted-foreground">{recording ? "Esc to cancel" : "Change"}</span>
        </button>
        {changed && !recording && !pending && (
          <Button type="button" variant="ghost" size="icon-sm" disabled={disabled} aria-label={`Reset ${label} to ${resetValue ? spoken(resetValue, platform) : "not set"}`} title="Reset" onClick={() => save(resetValue)} className="me-1 text-ink-3 hover:text-foreground disabled:opacity-100 pointer-coarse:me-0 pointer-coarse:size-11">
            <RotateCcwIcon aria-hidden />
          </Button>
        )}
        {value !== null && !recording && !pending && !required && (
          <Button type="button" variant="ghost" size="icon-sm" disabled={disabled} aria-label={`Clear ${label}`} title="Clear" onClick={() => save(null)} className="me-1 text-ink-3 hover:text-foreground disabled:opacity-100 pointer-coarse:me-0 pointer-coarse:size-11">
            <XIcon aria-hidden />
          </Button>
        )}
      </div>
      {message && (
        <div className="flex min-h-7 flex-wrap items-center gap-x-2 gap-y-1">
          <span id={`${id}-message`} className="text-ui text-destructive-ink">{message}</span>
          {pending && (
            <span className="flex gap-1">
              <Button type="button" variant="secondary" size="sm" onClick={() => save(pending.value, pending.owner)}>Use it here</Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setPending(null)
                  button.current?.focus()
                }}
              >
                Keep the old keys
              </Button>
            </span>
          )}
        </div>
      )}
      <span role="status" className="sr-only">{live}</span>
      {name && (
        <input
          name={name}
          value={value ?? ""}
          required={required}
          disabled={disabled}
          readOnly={!required}
          tabIndex={-1}
          aria-hidden
          onChange={() => {}}
          // A form points here when it is required. The button is what people can use.
          onFocus={() => button.current?.focus()}
          className="pointer-events-none absolute start-4 top-4 size-px opacity-0"
        />
      )}
    </div>
  )
}

export { ShortcutRecorder, ShortcutKeys, matchesShortcut, useShortcutPlatform }
export type { ShortcutBinding, ShortcutPlatform, ShortcutRecorderProps }
