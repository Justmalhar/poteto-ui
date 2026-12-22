"use client"

import * as React from "react"
import { ArrowUpIcon, CornerUpLeftIcon, LightbulbIcon, MessageCircleQuestionIcon, TextQuoteIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { Popover, PopoverContent } from "@/components/ui/popover"
import { StatusIcon } from "@/components/ui/status-icon"

type Quote = {
  text: string
  /** The id of the SelectionSource it came from. */
  source: string
  /** Where it sits in the text of that source. */
  start: number
  end: number
  /** The source is gone. The quote stays readable, without its link. */
  missing?: boolean
}

type SelectionAnswer = { status: "thinking" | "done" | "failed"; text?: string }

const BLOCK = "p,li,pre,td,h1,h2,h3,h4,h5,h6,div"
const HIGHLIGHT = "poteto-quote"

function textNodes(source: Element) {
  const walker = document.createTreeWalker(source, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) nodes.push(walker.currentNode as Text)
  return nodes
}

function offsetIn(source: Element, node: Node, offset: number) {
  const range = document.createRange()
  range.selectNodeContents(source)
  range.setEnd(node, offset)
  return range.toString().length
}

/** The text between two offsets, with a line break wherever a new paragraph or list item starts. */
function readText(source: Element, start: number, end: number) {
  let at = 0
  let text = ""
  let last: Element | null | undefined
  for (const node of textNodes(source)) {
    const part = node.data.slice(Math.max(0, start - at), Math.max(0, end - at))
    at += node.data.length
    if (!part) continue
    const block = node.parentElement?.closest(BLOCK)
    if (text && block !== last) text += "\n"
    text += part
    last = block
  }
  return text.trim()
}

function pointAt(source: Element, offset: number, end = false) {
  let at = 0
  for (const node of textNodes(source)) {
    const next = at + node.data.length
    if (offset < next || (end && offset === next)) return { node, offset: offset - at }
    at = next
  }
}

function rangeAt(source: Element, start: number, end: number) {
  const from = pointAt(source, start)
  const to = pointAt(source, end, true)
  if (!from || !to) return
  const range = document.createRange()
  range.setStart(from.node, from.offset)
  range.setEnd(to.node, to.offset)
  return range
}

const sourceOf = (id: string) => document.querySelector(`[data-slot=selection-source][data-source="${CSS.escape(id)}"]`)

/** The live range of a quote. Looks for the words again when the message was edited around them. */
function rangeOf(quote: Quote) {
  const source = sourceOf(quote.source)
  if (!source) return
  if (readText(source, quote.start, quote.end) === quote.text) return rangeAt(source, quote.start, quote.end)
  const at = source.textContent.indexOf(quote.text)
  return at < 0 ? undefined : rangeAt(source, at, at + quote.text.length)
}

function paint(ranges: Range[]) {
  if (!("highlights" in CSS)) return
  if (ranges.length) CSS.highlights.set(HIGHLIGHT, new Highlight(...ranges))
  else CSS.highlights.delete(HIGHLIGHT)
}

let fading: ReturnType<typeof setTimeout>

/** Scrolls to the exact words of a quote and marks them for a moment. Returns false when they are gone. */
function revealQuote(quote: Quote) {
  const range = rangeOf(quote)
  const source = sourceOf(quote.source)
  if (!range || !(source instanceof HTMLElement)) return false
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const parent = range.startContainer.parentElement ?? source
  parent.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" })
  source.focus({ preventScroll: true })
  paint([range])
  clearTimeout(fading)
  fading = setTimeout(() => paint([]), 2400)
  return true
}

/** The quotes the current selection covers, one for each message it touches. */
function readSelection(root: Element): Quote[] {
  const selection = document.getSelection()
  if (!selection?.rangeCount || selection.isCollapsed) return []
  const range = selection.getRangeAt(0)
  return Array.from(root.querySelectorAll<HTMLElement>("[data-slot=selection-source]")).flatMap((source) => {
    if (!range.intersectsNode(source)) return []
    const start = source.contains(range.startContainer) ? offsetIn(source, range.startContainer, range.startOffset) : 0
    const end = source.contains(range.endContainer) ? offsetIn(source, range.endContainer, range.endOffset) : source.textContent.length
    const text = readText(source, start, end)
    return text ? { text, source: source.dataset.source ?? "", start, end } : []
  })
}

type Held = { anchor: [Element, number]; focus: [Element, number] }

/** The two ends of the selection, as offsets that survive when a streaming reply replaces its text nodes. */
function holdSelection(root: Element): Held | null {
  const selection = document.getSelection()
  if (!selection?.anchorNode || !selection.focusNode || selection.isCollapsed) return null
  const ends = ([[selection.anchorNode, selection.anchorOffset], [selection.focusNode, selection.focusOffset]] as const).flatMap(([node, offset]) => {
    const source = (node instanceof Element ? node : node.parentElement)?.closest("[data-slot=selection-source]")
    return source && root.contains(source) ? [[source, offsetIn(source, node, offset)] as [Element, number]] : []
  })
  return ends.length === 2 ? { anchor: ends[0], focus: ends[1] } : null
}

function selectWords(source: Element, start: number, end: number) {
  const range = rangeAt(source, start, end)
  if (!range) return
  document.getSelection()?.setBaseAndExtent(range.startContainer, range.startOffset, range.endContainer, range.endOffset)
}

type SelectionSourceProps = Omit<React.ComponentProps<"div">, "id"> & {
  /** The id of the message, unique on the page. */
  source: string
}

/** Marks a message as text that can be selected and quoted. Arrow keys select by word once it has the focus. */
function SelectionSource({ source, className, onKeyDown, ...props }: SelectionSourceProps) {
  const hint = React.useId()
  return (
    <>
      <div
        data-slot="selection-source"
        data-source={source}
        role="group"
        aria-describedby={hint}
        // Without a tab stop there is no way to select part of a message from the keyboard.
        tabIndex={0}
        className={cn("rounded-sm outline-none focus-visible:shadow-focus", className)}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          const source = event.currentTarget
          const back = event.key === "ArrowLeft"
          if (event.target !== source || event.metaKey || event.ctrlKey || event.altKey || (!back && event.key !== "ArrowRight")) return
          event.preventDefault()
          const words = Array.from(source.textContent.matchAll(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu), (word) => [word.index, word.index + word[0].length])
          const selection = document.getSelection()
          const range = selection?.rangeCount && source.contains(selection.focusNode) && !selection.isCollapsed ? selection.getRangeAt(0) : undefined
          const start = range ? offsetIn(source, range.startContainer, range.startOffset) : -1
          const end = range ? offsetIn(source, range.endContainer, range.endOffset) : 0
          const word = !back
            ? words.find(([from]) => from >= end)
            : words.findLast(([, to]) => (event.shiftKey ? to < end && to > start : to <= start))
          if (word) selectWords(source, event.shiftKey && range ? start : word[0], word[1])
        }}
        {...props}
      />
      <span id={hint} hidden>
        Use the right and left arrow keys to select words, with Shift to select more.
      </span>
    </>
  )
}

type SelectionToolbarProps = Omit<React.ComponentProps<"div">, "onCopy"> & {
  /** Puts the words in the composer. Show them there with QuoteChip. */
  onQuote?: (quotes: Quote[]) => void
  /** Asks about the words and answers in place through `answer`. Also adds Explain. */
  onAsk?: (quotes: Quote[], question: string) => void
  /** The reply to the last question. */
  answer?: SelectionAnswer
  /** The panel closed. Stop a question that is still running. */
  onClose?: () => void
  explainPrompt?: string
}

type Open = { quotes: Quote[]; mode: "bar" | "ask" | "answer"; question: string; touch: boolean }

function SelectionToolbar({ onQuote, onAsk, answer, onClose, explainPrompt = "Explain this", className, children, ...props }: SelectionToolbarProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const pressing = React.useRef(false)
  const touch = React.useRef(false)
  const held = React.useRef<Held | null>(null)
  const [state, setState] = React.useState<Open | null>(null)
  const [visible, setVisible] = React.useState(false)
  const [question, setQuestion] = React.useState("")
  const open = visible && state !== null

  const read = React.useEffectEvent(() => {
    if (root.current) held.current = holdSelection(root.current)
    if (!root.current || pressing.current || popup.current?.contains(document.activeElement) || (open && state?.mode !== "bar")) return
    const quotes = readSelection(root.current)
    if (!quotes.length) return setVisible(false)
    paint([])
    setState({ quotes, mode: "bar", question: "", touch: touch.current })
    setVisible(true)
  })
  const reach = React.useEffectEvent((event: KeyboardEvent) => {
    if (!open || popup.current?.contains(document.activeElement)) return
    if (event.key === "Tab" && !event.shiftKey) {
      const first = popup.current?.querySelector<HTMLElement>("button")
      if (!first) return
      event.preventDefault()
      first.focus()
    }
  })

  React.useEffect(() => {
    const down = (event: PointerEvent) => {
      touch.current = event.pointerType === "touch"
      pressing.current = event.pointerType === "mouse" && Boolean(root.current?.contains(event.target as Node))
    }
    const up = () => {
      if (!pressing.current) return
      pressing.current = false
      // A press that clears the selection only reports it after pointerup.
      setTimeout(read)
    }
    const change = () => read()
    // New text in a message drops the selection. This runs before the browser reports that, and puts it back.
    const mutated = new MutationObserver(() => {
      if (!held.current || !document.getSelection()?.isCollapsed) return
      const { anchor, focus } = held.current
      const forward = anchor[0] !== focus[0] || anchor[1] < focus[1]
      const from = pointAt(anchor[0], anchor[1], !forward)
      const to = pointAt(focus[0], focus[1], forward)
      if (from && to) document.getSelection()?.setBaseAndExtent(from.node, from.offset, to.node, to.offset)
    })
    if (root.current) mutated.observe(root.current, { subtree: true, childList: true, characterData: true })
    const key = (event: KeyboardEvent) => reach(event)
    document.addEventListener("pointerdown", down, true)
    document.addEventListener("pointerup", up, true)
    document.addEventListener("selectionchange", change)
    document.addEventListener("keydown", key, true)
    return () => {
      mutated.disconnect()
      document.removeEventListener("pointerdown", down, true)
      document.removeEventListener("pointerup", up, true)
      document.removeEventListener("selectionchange", change)
      document.removeEventListener("keydown", key, true)
    }
  }, [])

  // Focus in the question field takes the browser's own selection away, so the words get a mark of their own.
  React.useEffect(() => {
    if (!open || state.mode === "bar") return
    paint(state.quotes.flatMap((quote) => rangeOf(quote) ?? []))
    held.current = null
    if (!(document.activeElement instanceof HTMLInputElement)) document.getSelection()?.removeAllRanges()
    return () => paint([])
  }, [open, state])

  const close = () => {
    const source = state && sourceOf(state.quotes[0].source)
    // A question or an answer that changed while it was open can leave the focus on the page itself.
    const inside = popup.current?.contains(document.activeElement) || (state?.mode !== "bar" && document.activeElement === document.body)
    if (state?.mode === "answer") onClose?.()
    held.current = null
    // Clearing the selection can drop the focus, so the focus moves last.
    document.getSelection()?.removeAllRanges()
    if (inside && source instanceof HTMLElement) source.focus({ preventScroll: true })
    setVisible(false)
  }
  const quote = () => {
    if (!state) return
    onQuote?.(state.quotes)
    close()
  }
  const ask = (text: string) => {
    if (!state || !text.trim()) return
    popup.current?.focus()
    setState({ ...state, mode: "answer", question: text.trim() })
    onAsk?.(state.quotes, text.trim())
  }

  const messages = state?.quotes.length ?? 0
  const all = state?.quotes.map((entry) => entry.text).join("\n\n") ?? ""

  return (
    <div
      ref={root}
      data-slot="selection-toolbar"
      className={cn("**:[::highlight(poteto-quote)]:bg-signal/22 [&::highlight(poteto-quote)]:bg-signal/22", className)}
      {...props}
    >
      {children}
      <span role="status" className="sr-only">
        {open && state.mode === "bar" ? "Press Tab for actions on the selected text" : ""}
      </span>
      <Popover open={open} onOpenChange={(next) => !next && close()}>
        <PopoverContent
          ref={popup}
          aria-label={state?.mode === "answer" ? "Answer about the selected text" : "Selected text"}
          // Phones put their own copy menu above the words.
          side={state?.touch ? "bottom" : "top"}
          sideOffset={state?.touch ? 28 : 8}
          initialFocus={false}
          finalFocus={false}
          anchor={
            state
              ? {
                  getBoundingClientRect: () => (rangeOf(state.quotes[0]) ?? root.current ?? document.body).getBoundingClientRect(),
                  contextElement: sourceOf(state.quotes[0].source) ?? undefined,
                }
              : null
          }
          // A press on the bar would clear the selection.
          onMouseDown={(event) => !(event.target instanceof HTMLInputElement) && state?.mode === "bar" && event.preventDefault()}
          className={cn("gap-0", state?.mode === "answer" ? "w-80 p-4 pt-3" : "w-auto rounded-full p-1", state?.mode === "ask" && "w-80")}
        >
          {state?.mode === "bar" && (
            <div className="flex items-center gap-0.5">
              {messages > 1 && <span className="ps-2.5 pe-1 text-caption text-muted-foreground">{messages} messages</span>}
              {onAsk && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setQuestion("")
                    setState({ ...state, mode: "ask" })
                  }}
                >
                  <MessageCircleQuestionIcon aria-hidden data-icon="inline-start" />
                  Ask
                </Button>
              )}
              {onAsk && (
                <Button variant="ghost" size="sm" onClick={() => ask(explainPrompt)}>
                  <LightbulbIcon aria-hidden data-icon="inline-start" />
                  Explain
                </Button>
              )}
              {onQuote && (
                <Button variant="ghost" size="sm" onClick={quote}>
                  <TextQuoteIcon aria-hidden data-icon="inline-start" />
                  Quote
                </Button>
              )}
              <CopyButton value={all} aria-label="Copy selected text" />
            </div>
          )}
          {state?.mode === "ask" && (
            <form
              className="flex items-center gap-1 ps-3"
              onSubmit={(event) => {
                event.preventDefault()
                ask(question)
              }}
            >
              <input
                autoFocus
                aria-label="Question about the selected text"
                placeholder="Ask about this"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                className="h-8 min-w-0 flex-1 bg-transparent text-title outline-none placeholder:text-muted-foreground md:text-ui"
              />
              <Button type="submit" size="icon-sm" aria-label="Ask" disabled={!question.trim()} className="disabled:bg-wash disabled:text-ink-64 disabled:opacity-100">
                <ArrowUpIcon aria-hidden />
              </Button>
            </form>
          )}
          {state?.mode === "answer" && (
            <>
              <div className="flex items-center gap-2">
                <p className="min-w-0 flex-1 truncate text-ui font-medium">{state.question}</p>
                <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={close} className="-me-2 text-ink-3 hover:text-foreground">
                  <XIcon aria-hidden />
                </Button>
              </div>
              <div aria-live="polite" aria-busy={answer?.status === "thinking"} className="mt-1 text-ui">
                {answer?.status === "failed" ? (
                  <p className="flex gap-2">
                    <StatusIcon aria-hidden status="failed" className="size-4 shrink-0" />
                    {answer.text ?? "No answer came back."}
                  </p>
                ) : answer?.text ? (
                  <p className="max-h-60 overflow-y-auto text-label/5 font-normal whitespace-pre-wrap">{answer.text}</p>
                ) : (
                  <p className="w-fit text-shimmer">Reading the selection</p>
                )}
              </div>
              {answer && answer.status !== "thinking" && (
                <div className="mt-3 flex justify-end gap-2">
                  {onQuote && (
                    <Button variant="ghost" size="sm" onClick={quote}>
                      Continue in chat
                    </Button>
                  )}
                  {answer.status === "failed" ? (
                    <Button variant="secondary" size="sm" onClick={() => ask(state.question)}>
                      Try again
                    </Button>
                  ) : (
                    <CopyButton value={answer.text ?? ""} variant="secondary">
                      Copy
                    </CopyButton>
                  )}
                </div>
              )}
            </>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}

type QuoteChipProps = Omit<React.ComponentProps<"div">, "children"> & {
  quote: Quote
  /** Adds a remove button, for the composer. */
  onRemove?: () => void
  /** Replaces the scroll to the words, for example when the message is not loaded yet. Return false when they are gone. */
  onReveal?: (quote: Quote) => boolean
}

/** A quote in the composer or above a sent message. A press goes back to the exact words. */
function QuoteChip({ quote, onRemove, onReveal = revealQuote, className, ...props }: QuoteChipProps) {
  const [gone, setGone] = React.useState(false)
  const missing = quote.missing || gone
  const lines = <span className="line-clamp-2 whitespace-pre-line">{quote.text}</span>
  return (
    <div data-slot="quote-chip" data-missing={missing || undefined} className={cn("flex w-full min-w-0 items-start gap-1 rounded-md bg-wash p-1 text-ui text-ink-3", className)} {...props}>
      <div className="min-w-0 flex-1">
        {missing ? (
          <div className="flex gap-2 p-1.5">
            <TextQuoteIcon aria-hidden className="size-4 shrink-0" />
            <div className="min-w-0">
              {lines}
              <p role="status" className="mt-0.5 text-caption">The original message is gone. The quote still goes along.</p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setGone(!onReveal(quote))}
            className="group/quote flex w-full gap-2 rounded-sm p-1.5 text-start outline-none transition-colors duration-[160ms] hover:text-foreground focus-visible:shadow-focus"
          >
            <CornerUpLeftIcon aria-hidden className="size-4 shrink-0" />
            <span className="sr-only">Go to the quoted words: </span>
            {lines}
          </button>
        )}
      </div>
      {onRemove && (
        <Button type="button" variant="ghost" size="icon-xs" aria-label="Remove quote" onClick={onRemove} className="hit-area m-0.5 text-ink-3 hover:text-foreground">
          <XIcon aria-hidden />
        </Button>
      )}
    </div>
  )
}

export { QuoteChip, SelectionSource, SelectionToolbar, revealQuote }
export type { Quote, SelectionAnswer, SelectionToolbarProps }
