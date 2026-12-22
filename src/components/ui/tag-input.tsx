"use client"

import * as React from "react"
import { TriangleAlertIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const GLYPH: Record<string, [glyph: string, name: string]> = { " ": ["\u2423", "space"], "\n": ["\u21b5", "new line"], "\t": ["\u21e5", "tab"] }

// In literal mode a new line cannot be typed into a single line field, so it is typed as \n and read back here.
const readEscapes = (text: string) => text.replace(/\\([nt\\])/g, (_, c: string) => (c === "n" ? "\n" : c === "t" ? "\t" : "\\"))
const writeEscapes = (text: string) => text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\t/g, "\\t")
const spoken = (text: string) => text.replace(/[ \n\t]/g, (c) => (c === " " ? " " : ` ${GLYPH[c][1]} `)).trim() || [...text].map((c) => GLYPH[c]?.[1] ?? c).join(" ")

type TagInputProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  value?: string[]
  defaultValue?: string[]
  /** Runs with every tag, and with the ones that fail validate so you can hold back the save. */
  onValueChange?: (value: string[], invalid: string[]) => void
  /** Returns why a tag is wrong, or nothing when it is fine. A wrong tag stays, so people can fix it. */
  validate?: (tag: string) => string | null | undefined
  /** Cleans a tag before it is added and compared. Trims by default. */
  normalize?: (tag: string) => string
  /** Keeps spaces and commas, and draws spaces and new lines so they can be seen. Type \n for a new line. */
  literal?: boolean
  max?: number
  /** What one tag is, for the messages: "domain", "stop sequence". */
  noun?: string
  placeholder?: string
  /** One hidden field is sent for each valid tag. */
  name?: string
  disabled?: boolean
  required?: boolean
  /** Attributes for the text field, such as type hints for a phone keyboard. */
  inputMode?: React.ComponentProps<"input">["inputMode"]
}

function TagText({ text, literal }: { text: string; literal: boolean }) {
  if (!literal) return <span className="truncate">{text}</span>
  return (
    <span className="truncate font-mono whitespace-pre">
      {text.split(/([ \n\t])/).map((part, i) => (GLYPH[part] ? <span key={i} className="mx-px text-label/4 text-ink-64">{GLYPH[part][0]}</span> : part))}
    </span>
  )
}

function TagInput({
  id: idProp,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  validate,
  literal = false,
  normalize = literal ? (tag) => tag : (tag) => tag.trim(),
  max = Infinity,
  noun = "value",
  placeholder,
  name,
  disabled = false,
  required = false,
  inputMode,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  "aria-invalid": ariaInvalid,
  "aria-describedby": describedBy,
  ...props
}: TagInputProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const input = React.useRef<HTMLInputElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const tags = valueProp ?? inner
  const [draft, setDraft] = React.useState("")
  const [selected, setSelected] = React.useState<number | null>(null)
  // The tag taken back into the field, and where it returns to.
  const [editing, setEditing] = React.useState<{ index: number; tag: string } | null>(null)
  const [notice, setNotice] = React.useState<{ text: string; tag?: string } | null>(null)

  const reasons = tags.map((tag) => validate?.(tag) || null)
  const wrong = reasons.findIndex(Boolean)
  const wrongCount = reasons.filter(Boolean).length
  const problem = wrong < 0 ? null : `"${tags[wrong]}": ${reasons[wrong]}${wrongCount > 1 ? ` (and ${wrongCount - 1} more to fix)` : ""}`
  const full = tags.length >= max

  React.useEffect(() => input.current?.setCustomValidity(problem ?? ""), [problem])

  const update = (next: string[]) => {
    setInner(next)
    onValueChange?.(next, validate ? next.filter((tag) => validate(tag)) : [])
  }

  const add = (parts: string[], from: "key" | "paste" | "blur") => {
    const next = tags.slice()
    let at = Math.min(editing?.index ?? next.length, next.length)
    let twin: string | undefined
    let twins = 0
    const left: string[] = []
    for (const part of parts) {
      const tag = normalize(part)
      if (!tag) continue
      if (next.includes(tag)) {
        twin ??= tag
        twins++
      } else if (next.length >= max) left.push(part)
      else next.splice(at++, 0, tag)
    }
    if (next.length !== tags.length) update(next)
    setSelected(null)
    if (next.length !== tags.length || !parts.length) setEditing(null)
    const notes = [
      twins > 0 && (twins === 1 ? "Already added" : `${twins} were already added`),
      left.length > 0 && `The limit is ${max}${from === "paste" ? `, so ${left.length} did not fit` : ". Remove one first"}`,
    ].filter(Boolean)
    setNotice(notes.length ? { text: `${notes.join(". ")}.`, tag: twin } : null)
    // What could not be added stays in the field, so nobody has to type it again.
    setDraft(left.length ? left.map((part) => (literal ? writeEscapes(part) : part)).join(literal ? "" : ", ") : twins && parts.length === 1 && from !== "blur" ? draft : "")
  }

  const commit = (from: "key" | "blur") => add(literal ? [readEscapes(draft)] : draft.split(","), from)

  const remove = (index: number) => {
    update(tags.filter((_, i) => i !== index))
    setNotice(null)
    setSelected(null)
    input.current?.focus()
  }

  const edit = (index: number) => {
    if (draft.trim()) return
    setEditing({ index, tag: tags[index] })
    update(tags.filter((_, i) => i !== index))
    setDraft(literal ? writeEscapes(tags[index]) : tags[index])
    setSelected(null)
    setNotice(null)
    input.current?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
    const { selectionStart, selectionEnd } = event.currentTarget
    const atStart = selectionStart === 0 && selectionEnd === 0
    if (selected !== null) {
      if (event.key === "Backspace" || event.key === "Delete") {
        event.preventDefault()
        remove(selected)
        return
      }
      if (event.key === "Enter") {
        event.preventDefault()
        edit(selected)
        return
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault()
        const next = selected + (event.key === "ArrowLeft" ? -1 : 1)
        setSelected(next >= tags.length ? null : Math.max(0, next))
        return
      }
      if (event.key === "Escape") event.stopPropagation()
      if (event.key !== "Shift") setSelected(null)
    }
    if (event.key === "Enter" || (event.key === "," && !literal)) {
      // An empty field lets Enter submit the form.
      if (!draft && event.key === "Enter") return
      event.preventDefault()
      commit("key")
    } else if ((event.key === "Backspace" || event.key === "ArrowLeft") && atStart && tags.length > 0 && selected === null) {
      if (event.key === "Backspace" && event.repeat) return
      event.preventDefault()
      setSelected(tags.length - 1)
    } else if (event.key === "Escape" && editing) {
      event.stopPropagation()
      const next = tags.slice()
      next.splice(editing.index, 0, editing.tag)
      update(next)
      setEditing(null)
      setDraft("")
      setNotice(null)
    }
  }

  const message = notice?.text ?? problem

  return (
    <div data-slot="tag-input" className={cn("flex w-full min-w-0 flex-col gap-1.5", className)} {...props}>
      <div
        data-slot="tag-input-control"
        aria-disabled={disabled || undefined}
        // The box is one large field: a press beside the tags starts typing.
        onPointerDown={(event) => {
          if (event.target !== event.currentTarget || disabled) return
          event.preventDefault()
          input.current?.focus()
        }}
        className="flex min-h-9 cursor-text flex-wrap items-center gap-1 rounded-sm px-1.5 py-1.5 shadow-ring transition-[background-color,box-shadow] duration-[160ms] ease-out-soft hover:bg-wash-faint has-[input:focus]:bg-transparent has-[input:focus]:shadow-[0_0_0_1px_var(--ring)] has-[input[aria-invalid=true]]:shadow-[0_0_0_1px_var(--destructive)] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent pointer-coarse:gap-2 pointer-coarse:py-2 motion-reduce:transition-none"
      >
        {tags.length > 0 && (
          <ul aria-label={`Added ${noun}s`} className="contents">
            {tags.map((tag, index) => {
              const reason = reasons[index]
              return (
                <li
                  key={tag}
                  data-slot="tag-input-tag"
                  data-selected={selected === index || undefined}
                  data-hit={notice?.tag === tag || undefined}
                  data-invalid={reason ? true : undefined}
                  className={cn(
                    "flex h-6 max-w-full min-w-0 items-center rounded-full bg-wash text-caption font-medium text-foreground transition-[background-color,box-shadow,opacity,scale] duration-[220ms] ease-pop starting:opacity-0 motion-safe:starting:scale-90 motion-reduce:transition-none pointer-coarse:h-8",
                    "data-hit:bg-wash-on data-hit:shadow-[0_0_0_1.5px_var(--foreground)] data-selected:bg-primary data-selected:text-primary-foreground data-selected:**:text-primary-foreground",
                    "data-invalid:not-data-selected:bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] data-invalid:not-data-selected:text-destructive-ink"
                  )}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={disabled}
                    aria-label={`Edit ${literal ? spoken(tag) : tag}${reason ? `, not valid: ${reason}` : ""}`}
                    title={literal ? undefined : tag}
                    onClick={() => edit(index)}
                    className="relative flex h-full min-w-0 cursor-text items-center gap-1 rounded-s-full ps-2.5 pe-1 outline-none focus-visible:shadow-focus pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5"
                  >
                    {reason && <TriangleAlertIcon aria-hidden className="size-3 shrink-0" />}
                    <TagText text={tag} literal={literal} />
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    tabIndex={-1}
                    disabled={disabled}
                    aria-label={`Remove ${literal ? spoken(tag) : tag}`}
                    onClick={() => remove(index)}
                    className="me-0.5 size-5 text-ink-3 hover:text-foreground disabled:opacity-100 pointer-coarse:me-0 pointer-coarse:size-8"
                  >
                    <XIcon aria-hidden />
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
        <input
          ref={input}
          id={id}
          type="text"
          value={draft}
          disabled={disabled}
          required={required && tags.length === 0}
          inputMode={inputMode}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={tags.length === 0 || (editing === null && !full) ? placeholder : undefined}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          aria-invalid={problem ? true : ariaInvalid}
          aria-describedby={[describedBy, `${id}-help`, message && `${id}-message`].filter(Boolean).join(" ")}
          onChange={(event) => {
            setDraft(event.target.value)
            setSelected(null)
            setNotice(null)
          }}
          onKeyDown={onKeyDown}
          onPaste={(event) => {
            const text = event.clipboardData.getData("text").replace(/\r\n?/g, "\n")
            const parts = text.split(literal ? /\n+/ : /[\n,;\t]+/).filter((part) => part.trim())
            if (parts.length < 2) return
            event.preventDefault()
            add(draft.trim() ? [literal ? readEscapes(draft) : draft, ...parts] : parts, "paste")
          }}
          onBlur={() => {
            setSelected(null)
            // A stray space must not become a stop sequence just because focus moved.
            if (draft.trim()) commit("blur")
            else setNotice(null)
          }}
          className={cn(
            "h-6 flex-1 bg-transparent px-1.5 text-ellipsis text-title text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-ui pointer-coarse:h-8",
            (full || disabled) && tags.length > 0 ? "w-4 min-w-4 px-0" : "min-w-24",
            literal && "font-mono placeholder:font-sans"
          )}
        />
        {Number.isFinite(max) && (
          <span aria-hidden className={cn("ms-auto pe-1.5 text-caption tabular-nums", full ? "text-foreground" : "text-muted-foreground")}>
            {tags.length} of {max}
          </span>
        )}
      </div>
      <p id={`${id}-message`} role="status" className={cn("text-ui font-normal [overflow-wrap:anywhere] empty:hidden", notice ? "text-ink-64" : "text-destructive-ink")}>
        {message}
      </p>
      <span id={`${id}-help`} hidden>
        {literal ? "Enter adds" : "Enter or comma adds"}. Backspace selects the last {noun}, then removes it. Arrow keys select, Enter edits.
        {Number.isFinite(max) ? ` ${tags.length} of ${max} added.` : ""}
      </span>
      <span role="status" className="sr-only">
        {selected === null ? "" : `${literal ? spoken(tags[selected] ?? "") : tags[selected]} selected, ${selected + 1} of ${tags.length}`}
      </span>
      {name && tags.map((tag, i) => !reasons[i] && <input key={tag} type="hidden" name={name} value={tag} disabled={disabled} />)}
    </div>
  )
}

export { TagInput }
export type { TagInputProps }
