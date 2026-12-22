"use client"

import * as React from "react"
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

type TreeViewItem = {
  id: string
  label: React.ReactNode
  /** Text matched by type-ahead. Defaults to the label when it is a string. */
  textValue?: string
  icon?: React.ReactNode
  /** Trailing slot: a count, a status badge or a shortcut. */
  badge?: React.ReactNode
  children?: TreeViewItem[]
  /** Shows a chevron before the children are loaded, for lazy trees. */
  hasChildren?: boolean
  loading?: boolean
  disabled?: boolean
}

type TreeViewProps = Omit<React.ComponentProps<"ul">, "defaultValue" | "onSelect"> & {
  items: TreeViewItem[]
  selectionMode?: "single" | "multiple" | "none"
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (expanded: string[], item: TreeViewItem) => void
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (selected: string[]) => void
  /** Vertical lines that trace each open branch. */
  guides?: boolean
}

type Row = { item: TreeViewItem; level: number; parent: string | null; pos: number; size: number }

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const INDENT = 16

const isBranch = (item: TreeViewItem) => !!item.children?.length || !!item.hasChildren
const textOf = (item: TreeViewItem) => (item.textValue ?? (typeof item.label === "string" ? item.label : "")).toLowerCase()

function useControllable<T>(value: T | undefined, initial: T) {
  const [state, setState] = React.useState(initial)
  return [value ?? state, setState] as const
}

function flatten(items: TreeViewItem[], open: Set<string>, level = 1, parent: string | null = null, out: Row[] = []) {
  items.forEach((item, i) => {
    out.push({ item, level, parent, pos: i + 1, size: items.length })
    if (open.has(item.id) && item.children) flatten(item.children, open, level + 1, item.id, out)
  })
  return out
}

function TreeView({
  items,
  selectionMode = "single",
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  guides = true,
  className,
  onKeyDown: onKeyDownProp,
  ...props
}: TreeViewProps) {
  const [expanded, setExpanded] = useControllable(expandedProp, defaultExpanded)
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected)
  const [focusId, setFocusId] = React.useState<string | null>(null)
  const nodes = React.useRef(new Map<string, HTMLLIElement>())
  const typeahead = React.useRef({ text: "", at: 0 })

  const open = new Set(expanded)
  const rows = flatten(items, open)
  const tabId = rows.some((r) => r.item.id === focusId) ? focusId : (rows.find((r) => selected.includes(r.item.id)) ?? rows[0])?.item.id

  const setOpen = (item: TreeViewItem, next: boolean) => {
    if (item.disabled || open.has(item.id) === next) return
    const ids = next ? [...expanded, item.id] : expanded.filter((id) => id !== item.id)
    setExpanded(ids)
    onExpandedChange?.(ids, item)
  }
  const select = (item: TreeViewItem, mode: "replace" | "toggle" | "add" = "replace") => {
    if (selectionMode === "none" || item.disabled) return
    let ids: string[]
    if (selectionMode === "single") ids = [item.id]
    else if (mode === "add") ids = selected.includes(item.id) ? selected : [...selected, item.id]
    else ids = selected.includes(item.id) ? selected.filter((id) => id !== item.id) : [...selected, item.id]
    setSelected(ids)
    onSelectedChange?.(ids)
  }
  const focus = (id: string | undefined | null) => {
    if (!id) return
    setFocusId(id)
    nodes.current.get(id)?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    onKeyDownProp?.(e)
    if (e.defaultPrevented || !(e.target instanceof HTMLElement) || !e.target.matches("[data-slot=tree-view-item]")) return
    const at = rows.findIndex((r) => r.item.id === tabId)
    const row = rows[at]
    if (!row || e.altKey || e.ctrlKey || e.metaKey) return
    const { item } = row
    const move = (to: number) => {
      const next = rows[Math.max(0, Math.min(rows.length - 1, to))]
      focus(next?.item.id)
      if (e.shiftKey && selectionMode === "multiple" && next) select(next.item, "add")
    }
    let key = e.key
    if ((key === "ArrowLeft" || key === "ArrowRight") && getComputedStyle(e.currentTarget).direction === "rtl") {
      key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft"
    }

    switch (key) {
      case "ArrowDown":
        move(at + 1)
        break
      case "ArrowUp":
        move(at - 1)
        break
      case "Home":
        move(0)
        break
      case "End":
        move(rows.length - 1)
        break
      case "ArrowRight":
        if (!isBranch(item)) break
        if (!open.has(item.id)) setOpen(item, true)
        else if (item.children?.length) focus(item.children[0].id)
        break
      case "ArrowLeft":
        if (isBranch(item) && open.has(item.id) && !item.disabled) setOpen(item, false)
        else focus(row.parent)
        break
      case "Enter":
        if (selectionMode === "none" && isBranch(item)) setOpen(item, !open.has(item.id))
        else select(item, selectionMode === "multiple" ? "toggle" : "replace")
        break
      case " ":
        if (selectionMode === "none" && isBranch(item)) setOpen(item, !open.has(item.id))
        else select(item, "toggle")
        break
      case "*": {
        const siblings = rows.filter((r) => r.parent === row.parent && isBranch(r.item) && !r.item.disabled && !open.has(r.item.id))
        if (siblings.length === 0) break
        const ids = [...expanded, ...siblings.map((s) => s.item.id)]
        setExpanded(ids)
        siblings.forEach((r) => onExpandedChange?.(ids, r.item))
        break
      }
      default: {
        if (e.key.length !== 1 || !/\S/.test(e.key)) return
        const now = e.timeStamp
        const t = typeahead.current
        const letter = e.key.toLowerCase()
        t.text = now - t.at > 500 ? letter : t.text + letter
        t.at = now
        const match = [...t.text].every((character) => character === letter) ? letter : t.text
        const order = [...rows.slice(at + (match.length === 1 ? 1 : 0)), ...rows.slice(0, at + 1)]
        focus(order.find((r) => textOf(r.item).startsWith(match))?.item.id)
      }
    }
    e.preventDefault()
  }

  const register = (id: string, el: HTMLLIElement | null) => {
    if (el) nodes.current.set(id, el)
    else nodes.current.delete(id)
  }
  const ctx: Ctx = { open, selected, tabId, selectionMode, guides, register, setOpen, select, focus, setFocusId }

  return (
    <ul
      role="tree"
      data-slot="tree-view"
      aria-multiselectable={selectionMode === "multiple" || undefined}
      className={cn("flex min-w-0 flex-col text-ui outline-none", className)}
      {...props}
      onKeyDown={onKeyDown}
    >
      {items.map((item, i) => (
        <TreeNode key={item.id} item={item} level={1} pos={i + 1} size={items.length} ctx={ctx} />
      ))}
    </ul>
  )
}

type Ctx = {
  open: Set<string>
  selected: string[]
  tabId: string | null | undefined
  selectionMode: NonNullable<TreeViewProps["selectionMode"]>
  guides: boolean
  register: (id: string, el: HTMLLIElement | null) => void
  setOpen: (item: TreeViewItem, next: boolean) => void
  select: (item: TreeViewItem, mode?: "replace" | "toggle" | "add") => void
  focus: (id: string) => void
  setFocusId: (id: string) => void
}

function TreeBranch({ children, level, guides }: { children: React.ReactNode; level: number; guides: boolean }) {
  const present = useIsPresent()
  const reduce = useReducedMotion()

  return (
    <motion.ul
      role="group"
      data-slot="tree-view-group"
      aria-hidden={present ? undefined : true}
      inert={!present}
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0, transition: reduce ? { duration: 0 } : { duration: 0.16, ease: [0.55, 0, 0.75, 0.4] } }}
      transition={reduce ? { duration: 0 } : SNAPPY}
      style={{ "--tree-guide-inset": `${15.5 + (level - 1) * INDENT}px` } as React.CSSProperties}
      className={cn(
        "relative overflow-hidden",
        guides && "before:pointer-events-none before:absolute before:inset-y-1 before:start-(--tree-guide-inset) before:z-[1] before:w-px before:bg-rule before:transition-colors before:duration-[160ms] group-has-[:focus-visible]/tree-item:before:bg-ink-36"
      )}
    >
      {children}
    </motion.ul>
  )
}

function TreeNode({ item, level, pos, size, ctx }: { item: TreeViewItem; level: number; pos: number; size: number; ctx: Ctx }) {
  const labelId = React.useId()
  const children = item.children ?? []
  const branch = isBranch(item)
  const isOpen = branch && ctx.open.has(item.id)
  const isSelected = ctx.selected.includes(item.id)
  const multi = ctx.selectionMode === "multiple"

  return (
    <li
      ref={(el) => ctx.register(item.id, el)}
      role="treeitem"
      data-slot="tree-view-item"
      aria-labelledby={labelId}
      aria-level={level}
      aria-posinset={pos}
      aria-setsize={size}
      aria-expanded={branch ? isOpen : undefined}
      aria-selected={ctx.selectionMode === "none" ? undefined : isSelected}
      aria-disabled={item.disabled || undefined}
      aria-busy={item.loading || undefined}
      tabIndex={ctx.tabId === item.id ? 0 : -1}
      onFocus={(e) => {
        if (e.target === e.currentTarget) ctx.setFocusId(item.id)
      }}
      className="group/tree-item outline-none [&:focus-visible>[data-slot=tree-view-row]]:shadow-[inset_0_0_0_2px_var(--ring)]"
    >
      <div
        id={labelId}
        data-slot="tree-view-row"
        data-selected={(isSelected && !multi) || undefined}
        onClick={(e) => {
          e.stopPropagation()
          ctx.focus(item.id)
          ctx.select(item, multi ? "toggle" : "replace")
          if (branch && !multi) ctx.setOpen(item, !isOpen)
        }}
        style={{ paddingInlineStart: 8 + (level - 1) * INDENT }}
        className={cn(
          "relative flex h-8 cursor-default items-center gap-1.5 rounded-sm pe-2 font-medium transition-[background-color,box-shadow] duration-[160ms] select-none hover:bg-wash data-selected:bg-wash-on motion-reduce:transition-none",
          item.disabled && "pointer-events-none opacity-50"
        )}
      >
        <span
          aria-hidden
          onClick={(e) => {
            if (!branch) return
            e.stopPropagation()
            ctx.focus(item.id)
            ctx.setOpen(item, !isOpen)
          }}
          className="relative grid size-4 shrink-0 place-items-center text-ink-3 after:absolute after:-inset-1.5"
        >
          {item.loading ? (
            <Spinner aria-hidden role="presentation" className="size-3.5 text-ink-3" />
          ) : (
            branch && (
              <ChevronRightIcon
                className={cn("size-3.5 transition-[rotate] duration-[220ms] ease-out-soft motion-reduce:transition-none", isOpen ? "rotate-90" : "rtl:rotate-180")}
              />
            )
          )}
        </span>
        {multi && (
          <span
            aria-hidden
            className={cn(
              "grid size-4 shrink-0 place-items-center rounded-[5px] transition-colors duration-[160ms]",
              isSelected ? "bg-primary text-primary-foreground" : "bg-track shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_18%,transparent)]"
            )}
          >
            {isSelected && <CheckIcon className="size-3" strokeWidth={2.5} />}
          </span>
        )}
        {item.icon && <span className="flex shrink-0 text-ink-3 [&_svg]:size-4">{item.icon}</span>}
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        {item.badge != null && <span className="ms-auto flex shrink-0 items-center text-caption text-muted-foreground">{item.badge}</span>}
      </div>
      <AnimatePresence initial={false}>
        {isOpen && children.length > 0 && (
          <TreeBranch level={level} guides={ctx.guides}>
            {children.map((child, i) => (
              <TreeNode key={child.id} item={child} level={level + 1} pos={i + 1} size={children.length} ctx={ctx} />
            ))}
          </TreeBranch>
        )}
      </AnimatePresence>
    </li>
  )
}

export { TreeView }
export type { TreeViewItem, TreeViewProps }
