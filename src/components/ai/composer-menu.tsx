"use client"

import * as React from "react"
import { AtSignIcon, ChevronLeftIcon, ChevronRightIcon, SlashIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ComposerOverlay, rectAt, typeInto, useComposerField } from "@/components/ai/composer-overlay"
import { Button, type ButtonProps } from "@/components/ui/button"
import { MenuHighlight } from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"

type ComposerMenuItem = {
  /** The text a token shows after the trigger, such as "refund-policy.pdf". Unique within its trigger. */
  value: string
  /** The name in the menu. Falls back to value. */
  label?: string
  description?: string
  icon?: React.ReactNode
  group?: string
  /** Extra words that find this item. */
  keywords?: string[]
  /** Why it cannot be picked right now. The row stays, so people learn the reason. */
  disabled?: string
  /** Opens a second level instead of picking. */
  items?: ComposerMenuItem[]
  /** Runs at once and leaves no token, for commands such as /clear. */
  run?: boolean
  /** Why this reference no longer works, such as "Deleted on Monday". It leaves the menu, and tokens that use it are flagged. */
  missing?: string
}

type ComposerMenuTrigger = {
  /** One character, such as "/" or "@". */
  char: string
  /** Names the list, such as "Commands". */
  label: string
  items: ComposerMenuItem[]
  /** Only opens at the start of the draft, as commands do. */
  start?: boolean
  /** Remote results. You filter, and pass the matches back as items. */
  onSearch?: (query: string, path: string[]) => void
  loading?: boolean
  /** Why the search failed. Offers another try. */
  error?: string
}

type ComposerToken = { start: number; end: number; trigger: string; item: ComposerMenuItem }

type ComposerMenuProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  /** The draft. Pass the same value to the Composer inside. */
  value: string
  triggers: ComposerMenuTrigger[]
  /** Items a draft may already hold that are not in the menu now, by trigger. */
  references?: Record<string, ComposerMenuItem[]>
  onSelect?: (item: ComposerMenuItem, trigger: string) => void
}

const nameOf = (item: ComposerMenuItem) => item.label ?? item.value

const flatten = (items: ComposerMenuItem[]): ComposerMenuItem[] => items.flatMap((item) => (item.items ? flatten(item.items) : item))

/** Finds the references in a draft. Use it when you send, to turn the text into ids. */
function findTokens(text: string, known: Record<string, ComposerMenuItem[]>): ComposerToken[] {
  const tokens: ComposerToken[] = []
  for (let at = 0; at < text.length; at++) {
    if (at > 0 && !/\s/.test(text[at - 1]) && !"([{\"'".includes(text[at - 1])) continue
    const trigger = text[at]
    const item = known[trigger]
      ?.filter((entry) => !entry.run && !entry.items && text.startsWith(entry.value, at + 1) && !/^[\p{L}\p{N}_-]/u.test(text.slice(at + 1 + entry.value.length)))
      .reduce<ComposerMenuItem | undefined>((longest, entry) => (longest && longest.value.length >= entry.value.length ? longest : entry), undefined)
    if (!item) continue
    const end = at + 1 + item.value.length
    tokens.push({ start: at, end, trigger, item })
    at = end - 1
  }
  return tokens
}

function rank(item: ComposerMenuItem, query: string) {
  const names = [nameOf(item), item.value].map((name) => name.toLowerCase())
  if (names.some((name) => name.startsWith(query))) return 0
  if (names.some((name) => name.split(/[\s/._-]+/).some((word) => word.startsWith(query)))) return 1
  if ([...names, ...(item.keywords ?? [])].some((name) => name.toLowerCase().includes(query))) return 2
  return 3
}

function search(items: ComposerMenuItem[], query: string) {
  const present = items.filter((item) => !item.missing)
  if (!query) return present
  const groups = [...new Set(present.map((item) => item.group))]
  return present
    .map((item) => ({ item, score: rank(item, query) }))
    .filter((entry) => entry.score < 3)
    .sort((a, b) => groups.indexOf(a.item.group) - groups.indexOf(b.item.group) || a.score - b.score)
    .map((entry) => entry.item)
}

/** The trigger being typed at the caret, if there is one. */
function matchAt(text: string, caret: number, triggers: ComposerMenuTrigger[]) {
  const line = text.slice(0, caret)
  for (let at = caret - 1; at >= 0 && caret - at <= 60 && text[at] !== "\n"; at--) {
    const trigger = triggers.find((entry) => entry.char === text[at])
    if (!trigger) continue
    const before = text.slice(0, at)
    if (trigger.start ? before.trim() : before && !/[\s([{"']$/.test(before)) continue
    return { trigger, start: at, query: line.slice(at + 1) }
  }
}

type Session = { char: string; start: number; query: string; path: string[]; open: boolean }

function ComposerMenu({ value, triggers, references, onSelect, className, children, ...props }: ComposerMenuProps) {
  const id = React.useId()
  const [field, ref] = useComposerField()
  const list = React.useRef<HTMLDivElement>(null)
  const caret = React.useRef(0)
  const [session, setSession] = React.useState<Session | null>(null)
  const [active, setActive] = React.useState(0)
  // Remote items leave the list with the next search, so a picked one has to be remembered here.
  const [picked, setPicked] = React.useState<Record<string, ComposerMenuItem[]>>({})

  const known = Object.fromEntries(
    triggers.map(({ char, items }) => {
      const byValue = new Map([...(picked[char] ?? []), ...flatten(items), ...(references?.[char] ?? [])].map((item) => [item.value, item]))
      return [char, [...byValue.values()]]
    })
  )
  const tokens = findTokens(value, known)
  const missing = tokens.filter((token) => token.item.missing)

  const trigger = triggers.find((entry) => entry.char === session?.char)
  const parent = session?.path.reduce<ComposerMenuItem | undefined>(
    (level, name) => (level ? level.items : trigger?.items)?.find((item) => item.value === name),
    undefined
  )
  const query = session?.query.trimStart().toLowerCase() ?? ""
  const level = parent?.items ?? trigger?.items ?? []
  const results = trigger?.onSearch ? level.filter((item) => !item.missing) : search(level, query)
  const waiting = Boolean(trigger?.loading)
  const usable = results.flatMap((item, index) => (item.disabled ? [] : index))
  const current = usable.includes(active) ? active : (usable[0] ?? -1)
  const open = Boolean(session?.open && field)

  React.useLayoutEffect(() => {
    if (!field || !open) return
    const attributes = { "aria-controls": `${id}list`, "aria-autocomplete": "list", "aria-haspopup": "listbox", ...(current >= 0 && { "aria-activedescendant": `${id}${current}` }) }
    for (const [name, attribute] of Object.entries(attributes)) field.setAttribute(name, attribute)
    const box = list.current
    const row = box?.querySelector<HTMLElement>("[data-highlighted]")
    // scrollIntoView would move the page as well.
    if (box && row) box.scrollTop = Math.max(row.offsetTop + row.offsetHeight + 6 - box.clientHeight, Math.min(box.scrollTop, current === usable[0] ? 0 : row.offsetTop - 6))
    return () => Object.keys(attributes).forEach((name) => field.removeAttribute(name))
    // Rows only move when the list itself changes, and that resets the highlight.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [field, open, current, id])

  const ask = (next: Session) => triggers.find((entry) => entry.char === next.char)?.onSearch?.(next.query, next.path)

  const update = (typed: boolean) => {
    if (!field) return
    const at = field.selectionStart
    const match = field.selectionEnd === at ? matchAt(field.value, at, triggers) : undefined
    const spaced = match && /\s/.test(match.query)
    // A name may hold a space, as in "@Ana Ruiz", so a space only ends the search when nothing starts that way.
    const continues = match && (!spaced || flatten(match.trigger.items).some((item) => nameOf(item).toLowerCase().startsWith(match.query.trimStart().toLowerCase())))
    const complete = match && findTokens(field.value, known).some((token) => token.start === match.start && token.end < at)
    if (!match || !continues || complete) return setSession(null)
    const same = session?.char === match.trigger.char && session.start === match.start
    if (!same && !typed) return
    const next = { char: match.trigger.char, start: match.start, query: match.query, path: same ? session.path : [], open: same ? session.open : true }
    if (same && next.query === session.query) return
    setActive(0)
    setSession(next)
    if (next.open) ask(next)
  }

  const go = (path: string[]) => {
    if (!field || !session) return
    const next = { ...session, path, query: "", open: true }
    // Typing runs update() at once, with the old level, so the new one is set after it.
    typeInto(field, session.start + 1, session.start + 1 + session.query.length, "")
    setActive(0)
    setSession(next)
    ask(next)
  }

  const pick = (item: ComposerMenuItem) => {
    if (!field || !session || item.disabled) return
    if (item.items) return go([...session.path, item.value])
    const end = session.start + 1 + session.query.length
    if (item.run) typeInto(field, session.start, end, "")
    else {
      setPicked((all) => ({ ...all, [session.char]: [...(all[session.char] ?? []).filter((entry) => entry.value !== item.value), item] }))
      const spaced = /^\s/.test(field.value.slice(end))
      typeInto(field, session.start, end, `${session.char}${item.value}${spaced ? "" : " "}`)
    }
    setSession(null)
    onSelect?.(item, session.char)
  }

  const close = () => setSession((now) => now && { ...now, open: false })

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!field || event.target !== field || event.nativeEvent.isComposing || event.keyCode === 229) return
    const plain = !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey
    if (open && session) {
      const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0
      const item = results[current]
      const take = (action: () => void) => {
        event.preventDefault()
        action()
      }
      if (step && plain && usable.length) return take(() => setActive(usable[(usable.indexOf(current) + step + usable.length) % usable.length]))
      if (event.key === "Escape") return take(() => (session.path.length ? go(session.path.slice(0, -1)) : close()))
      if ((event.key === "Enter" || event.key === "Tab") && plain) {
        if (item) return take(() => pick(item))
        if (waiting) return event.preventDefault()
        close()
      }
      if (event.key === "ArrowRight" && plain && item?.items) return take(() => pick(item))
      if ((event.key === "ArrowLeft" || event.key === "Backspace") && plain && session.path.length && !session.query) return take(() => go(session.path.slice(0, -1)))
    }
    const at = field.selectionStart
    if (field.selectionEnd !== at || (event.key !== "Backspace" && event.key !== "Delete")) return
    const back = event.key === "Backspace"
    const token = tokens.find(({ start, end }) => (back ? at > start && at <= end : at >= start && at < end))
    // Selecting it and letting the key through keeps the delete in the browser's undo history.
    if (token) field.setSelectionRange(token.start, token.end)
  }

  // The caret steps over a token as if it were one character.
  const snap = () => {
    if (!field) return
    const at = field.selectionStart
    const from = caret.current
    const token = field.selectionEnd === at ? tokens.find(({ start, end }) => at > start && at < end) : undefined
    const to = !token ? at : from <= token.start ? token.end : from >= token.end ? token.start : at - token.start < token.end - at ? token.start : token.end
    caret.current = to
    if (token) field.setSelectionRange(to, to)
  }

  const change = (type: "remove" | "replace", token: ComposerToken) => {
    if (!field) return
    const space = type === "remove" && value[token.end] === " " ? 1 : 0
    typeInto(field, token.start, token.end + space, type === "replace" ? token.trigger : "")
  }

  const status = !open ? "" : waiting ? "Searching" : trigger?.error ? trigger.error : results.length ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "No match"

  return (
    <div
      ref={ref}
      data-slot="composer-menu"
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
      onKeyDownCapture={onKeyDown}
      onInput={(event) => {
        if ((event.target as Element) !== field) return
        caret.current = field.selectionStart
        const { isComposing, inputType } = event.nativeEvent as InputEvent
        if (!isComposing) update(inputType !== "insertFromPaste" && inputType !== "historyUndo" && inputType !== "historyRedo")
      }}
      onCompositionEnd={() => update(true)}
      onSelect={(event) => {
        if (event.target !== field) return
        if (!open) snap()
        update(false)
      }}
      onBlur={(event) => (event.target as Element) === field && close()}
      {...props}
    >
      {children}
      {field && (
        <ComposerOverlay field={field}>
          {tokens.map((token, index) => (
            <React.Fragment key={token.start}>
              {value.slice(tokens[index - 1]?.end ?? 0, token.start)}
              {/* Painted over the text, so the tint is ink with alpha and not a rung of the solid wash ladder. */}
              <span
                data-slot="composer-token"
                data-missing={token.item.missing ? "" : undefined}
                className="-mx-0.5 rounded-xs bg-foreground/8 box-decoration-clone px-0.5 data-missing:bg-destructive/12 data-missing:underline data-missing:decoration-destructive data-missing:decoration-wavy data-missing:decoration-1 data-missing:underline-offset-4"
              >
                {value.slice(token.start, token.end)}
              </span>
            </React.Fragment>
          ))}
          {value.slice(tokens.at(-1)?.end ?? 0)}
        </ComposerOverlay>
      )}
      {missing.map((token) => (
        <div key={token.start} role="status" className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 px-2">
          <StatusIcon aria-hidden status="warning" className="size-4 shrink-0" />
          <p className="min-w-0 flex-1 basis-40 text-ui text-muted-foreground">
            <span className="font-medium break-words text-foreground">{nameOf(token.item)}</span> {token.item.missing}
          </p>
          <span className="ms-auto flex gap-1">
            <Button type="button" variant="ghost" size="sm" onClick={() => change("remove", token)}>
              Remove
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => change("replace", token)}>
              Replace
            </Button>
          </span>
        </div>
      ))}
      <span role="status" className="sr-only">
        {status}
      </span>
      <Popover open={open} onOpenChange={(next) => !next && close()}>
        <PopoverContent
          role="presentation"
          side="top"
          align="start"
          alignOffset={-6}
          sideOffset={8}
          initialFocus={false}
          finalFocus={false}
          anchor={
            field && session
              ? {
                  // In line with the trigger, but above the whole field, so the menu never hides what was typed before it.
                  getBoundingClientRect: () => {
                    const at = rectAt(field, session.start)
                    const { top } = field.getBoundingClientRect()
                    return new DOMRect(at.left, top, at.width, Math.max(0, at.bottom - top))
                  },
                  contextElement: field,
                }
              : null
          }
          // The field keeps the focus, so typing goes on while the list is used.
          onMouseDown={(event) => event.preventDefault()}
          className="w-80 gap-0 overflow-hidden rounded-lg p-0"
        >
          {parent && session && (
            <div className="flex h-10 shrink-0 items-center gap-1 px-1.5 pt-1.5">
              <Button type="button" variant="ghost" size="icon-sm" tabIndex={-1} aria-label={`Back to ${trigger?.label}`} onClick={() => go(session.path.slice(0, -1))}>
                <ChevronLeftIcon aria-hidden />
              </Button>
              <span className="truncate text-ui font-medium">{nameOf(parent)}</span>
            </div>
          )}
          <div
            ref={list}
            id={`${id}list`}
            role="listbox"
            aria-label={parent ? nameOf(parent) : trigger?.label}
            aria-busy={waiting || undefined}
            className="relative isolate max-h-[min(19rem,var(--available-height))] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5"
          >
            {results.map((item, index) => {
              const heading = item.group && item.group !== results[index - 1]?.group ? item.group : undefined
              return (
                <React.Fragment key={`${item.group}${item.value}`}>
                  {heading && (
                    <div role="presentation" className="px-2.5 pt-2 pb-1 text-caption font-medium text-ink-64">
                      {heading}
                    </div>
                  )}
                  <div
                    id={`${id}${index}`}
                    role="option"
                    aria-selected={index === current}
                    aria-disabled={item.disabled ? true : undefined}
                    data-highlighted={index === current ? "" : undefined}
                    onPointerMove={() => !item.disabled && index !== current && setActive(index)}
                    onClick={() => pick(item)}
                    className="group/option relative flex h-9 cursor-default items-center gap-2 rounded-sm px-2.5 text-ui font-medium select-none pointer-coarse:h-11 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-ink-3 data-highlighted:[&_svg:not([class*='text-'])]:text-foreground"
                  >
                    {item.icon && <span aria-hidden className={cn("grid size-5 shrink-0 place-items-center", item.disabled && "opacity-50")}>{item.icon}</span>}
                    <span className={cn("max-w-[70%] shrink-0 truncate", item.disabled && "text-ink-64")}>{nameOf(item)}</span>
                    <span className="min-w-0 flex-1 truncate text-caption text-muted-foreground group-data-highlighted/option:text-ink-3">{item.disabled ?? item.description}</span>
                    {item.items && (
                      <>
                        <span className="sr-only">, opens a list</span>
                        <ChevronRightIcon aria-hidden className="size-4" />
                      </>
                    )}
                  </div>
                </React.Fragment>
              )
            })}
            {results.length > 0 && <MenuHighlight />}
            {waiting &&
              results.length === 0 &&
              ["w-32", "w-44", "w-24"].map((width) => (
                <div key={width} aria-hidden className="flex h-9 items-center gap-2 px-2.5">
                  <Skeleton className="size-5 rounded-xs" />
                  <Skeleton className={cn("h-3", width)} />
                </div>
              ))}
            {!waiting && results.length === 0 && (
              <div className="flex min-h-9 items-center gap-2 px-2.5 py-1 text-ui text-muted-foreground">
                <span className="min-w-0 flex-1 break-words">{trigger?.error ?? (query ? `Nothing matches "${session?.query.trim()}"` : "Nothing here yet")}</span>
                {trigger?.error && session && (
                  <Button type="button" variant="secondary" size="sm" tabIndex={-1} onClick={() => ask(session)}>
                    Try again
                  </Button>
                )}
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

/** Opens a menu from the Composer toolbar, for touch and for people who do not know the key. */
function ComposerMenuButton({ trigger, "aria-label": label, className, ...props }: Omit<ButtonProps, "children" | "aria-label"> & { trigger: "/" | "@"; "aria-label": string }) {
  const Icon = trigger === "/" ? SlashIcon : AtSignIcon
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        const field = event.currentTarget.closest("[data-slot=composer-menu]")?.querySelector<HTMLTextAreaElement>("[data-slot=composer-input]")
        if (!field) return
        const at = field.selectionStart
        typeInto(field, at, field.selectionEnd, at > 0 && !/\s/.test(field.value[at - 1]) ? ` ${trigger}` : trigger)
      }}
      className={cn("size-8 text-ink-3 hover:text-foreground", className)}
      {...props}
    >
      <Icon aria-hidden />
    </Button>
  )
}

export { ComposerMenu, ComposerMenuButton, findTokens }
export type { ComposerMenuItem, ComposerMenuProps, ComposerMenuTrigger, ComposerToken }
