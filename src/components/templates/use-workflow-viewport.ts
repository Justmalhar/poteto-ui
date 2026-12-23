"use client"

import * as React from "react"
import { findNode, type WorkflowGraph } from "@/components/templates/workflow-canvas-graph"
import { boundsOf, fitStyle, fitView, keepInSight, reveal, zoomAt, type Box, type Point, type Size, type View } from "@/components/templates/workflow-canvas-view"

/** Below these, a step shows its name only, then its kind and status only. */
const detailOf = (zoom: number) => (zoom < 0.52 ? "far" : zoom < 0.64 ? "mid" : "full")

/** Pan and zoom. Until someone moves it, the view follows the graph and the size of the canvas. */
function useWorkflowViewport(ref: React.RefObject<HTMLElement | null>, graph: WorkflowGraph, selectedId: string | null, onIgnoredWheel: () => void) {
  const [size, setSize] = React.useState<Size | null>(null)
  const [pinned, setPinned] = React.useState<View | null>(null)
  const [glide, setGlide] = React.useState(false)
  const bounds = React.useMemo<Box>(() => {
    const box = boundsOf(graph.nodes)
    // Ways back to a loop run just outside the steps.
    const side = graph.nodes.some((node) => node.kind === "loop") ? 20 : 0
    return { x: box.x - side, y: box.y, w: box.w + side * 2, h: box.h }
  }, [graph.nodes])
  const view = pinned ?? (size && fitView(bounds, size))

  const latest = React.useRef({ view, bounds, size, graph, selectedId, onIgnoredWheel })
  React.useLayoutEffect(() => {
    latest.current = { view, bounds, size, graph, selectedId, onIgnoredWheel }
  })

  const api = React.useMemo(() => {
    const apply = (next: (view: View) => View, smooth: boolean) => {
      const now = latest.current
      if (!now.view || !now.size) return
      const view = keepInSight(next(now.view), now.bounds, now.size)
      // Several pointer events can land before React renders again, and each has to build on the one before.
      latest.current = { ...now, view }
      setGlide(smooth)
      setPinned(view)
    }
    const middle = (): Point => ({ x: (latest.current.size?.w ?? 0) / 2, y: (latest.current.size?.h ?? 0) / 2 })
    return {
      now: () => latest.current.view,
      pan: (x: number, y: number) => apply((v) => ({ ...v, x: v.x + x, y: v.y + y }), false),
      zoom: (factor: number, at?: Point) => apply((v) => zoomAt(v, factor, at ?? middle()), !at),
      zoomTo: (zoom: number) => apply((v) => zoomAt(v, zoom / v.zoom, middle()), true),
      /** Holds the view still while the graph under it changes. */
      hold: () => apply((v) => v, false),
      fit: () => {
        setGlide(true)
        setPinned(null)
      },
      show: (id: string) => {
        const node = findNode(latest.current.graph, id)
        const { view, size } = latest.current
        if (!node || !view || !size) return
        const next = reveal(view, node, size)
        if (next.x !== view.x || next.y !== view.y) apply(() => next, true)
      },
    }
  }, [])

  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const next = { w: el.clientWidth, h: el.clientHeight }
      if (!next.w || !next.h) return
      setSize((old) => (old?.w === next.w && old.h === next.h ? old : next))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])

  // The settings panel takes room from the canvas, so the step it belongs to may end up behind it.
  React.useLayoutEffect(() => {
    if (pinned && latest.current.selectedId) api.show(latest.current.selectedId)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new size can cover the step, a pan is on purpose
  }, [size, api])

  // React listens for wheel passively, and this one has to be able to stop the page.
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      const unit = event.deltaMode === 1 ? 16 : 1
      const box = el.getBoundingClientRect()
      // Browsers report a trackpad pinch as a wheel with Ctrl held.
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault()
        const step = Math.max(-60, Math.min(60, event.deltaY * unit))
        return api.zoom(Math.exp(-step * 0.008), { x: event.clientX - box.left, y: event.clientY - box.top })
      }
      if (!el.contains(document.activeElement)) return latest.current.onIgnoredWheel()
      event.preventDefault()
      const sideways = event.shiftKey && !event.deltaX
      api.pan(-(sideways ? event.deltaY : event.deltaX) * unit, sideways ? 0 : -event.deltaY * unit)
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [ref, api])

  const style = view ? ({ "--zoom": view.zoom, transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` } as React.CSSProperties) : (fitStyle(bounds) as React.CSSProperties)
  return { api, view, style, glide, detail: view ? detailOf(view.zoom) : "full" }
}

type ViewportApi = ReturnType<typeof useWorkflowViewport>["api"]

export { useWorkflowViewport }
export type { ViewportApi }
