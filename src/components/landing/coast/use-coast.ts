"use client"

import { useEffect, type RefObject } from "react"
import depthMap from "@/app/(landing)/coast-depth.webp"
import day from "@/app/(landing)/coast.webp"
import night from "@/app/(landing)/coast-night.webp"
import { createCoast, type Coast } from "./coast-gl"

// How far the nearest layer travels, as a share of the artwork's width and height.
const REACH = { x: 0.016, y: 0.02 }
const MAX_PIXELS = 1942

type Refs = { root: RefObject<HTMLElement | null>; back: RefObject<HTMLCanvasElement | null>; front?: RefObject<HTMLCanvasElement | null> }

type Options = {
  // How far the reader has moved through the section, from 0 to 1.
  scroll?: () => number
  // Shows night in the light theme and day in the dark one. The artwork loads once the scene is near.
  flip?: boolean
}

// Draws the coast while it is on screen.
export function useCoast({ root, back, front }: Refs, { scroll, flip = false }: Options = {}) {
  useEffect(() => {
    const host = root.current
    const canvas = back.current
    const overlay = front?.current ?? null
    if (!host || !canvas) return

    // The overlays ride at the depth of the things they are drawn on.
    const riders = [[".coast-far", 0.24], [".coast-near", 0.76]] as const
    const overlays = riders.flatMap(([name, depth]) => Array.from(host.querySelectorAll<SVGElement>(name), (node) => ({ node, depth })))

    let coast: Coast | null = null
    let frame = 0
    let visible = false
    let gone = false
    const target = { x: 0, y: 0 }
    const eased = { x: 0, y: 0 }
    const isNight = () => document.documentElement.classList.contains("dark") !== flip

    const size = () => {
      const { width, height } = canvas.getBoundingClientRect()
      const scale = Math.min(devicePixelRatio, 2, MAX_PIXELS / Math.max(1, width))
      Object.assign(canvas, { width: Math.round(width * scale), height: Math.round(height * scale) })
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const seconds = now / 1000
      // A slow sway keeps the depth readable on touch screens, where there is no pointer to follow.
      eased.x += (target.x + Math.sin(seconds * 0.35) * 0.22 - eased.x) * 0.05
      eased.y += (target.y + (scroll?.() ?? 0) * 1.6 - eased.y) * 0.08
      const x = eased.x * REACH.x
      const y = eased.y * REACH.y
      coast!.draw(x, y, seconds)
      for (const { node, depth } of overlays) node.style.translate = `${(-x * depth * 100).toFixed(3)}% ${(-y * depth * 100).toFixed(3)}%`
    }
    const run = () => {
      cancelAnimationFrame(frame)
      if (coast && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }

    const paint = async () => {
      const dark = isNight()
      host.removeAttribute("data-live")
      await coast!.setArt((dark ? night : day).src, dark)
      if (gone || dark !== isNight()) return
      host.setAttribute("data-live", "")
    }

    // Without a context the canvas paints white, so hand the frame back to the CSS artwork.
    const lost = () => {
      cancelAnimationFrame(frame)
      coast = null
      host.removeAttribute("data-live")
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      target.x = (event.clientX / innerWidth) * 2 - 1
      target.y = (event.clientY / innerHeight) * 2 - 1
    }
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })
    const resized = new ResizeObserver(size)
    const themed = new MutationObserver(() => coast && void paint())

    const start = () => createCoast(canvas, overlay, depthMap.src).then(async (made) => {
      if (!made || gone) return made?.dispose()
      coast = made
      size()
      await paint()
      seen.observe(host)
      resized.observe(canvas)
      themed.observe(document.documentElement, { attributeFilter: ["class"] })
      addEventListener("pointermove", move, { passive: true })
      document.addEventListener("visibilitychange", run)
    }, () => undefined)

    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      host.setAttribute("data-near", "")
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) void start()
    }, { rootMargin: "900px 0px" })
    canvas.addEventListener("webglcontextlost", lost)
    near.observe(host)

    return () => {
      gone = true
      cancelAnimationFrame(frame)
      host.removeAttribute("data-live")
      canvas.removeEventListener("webglcontextlost", lost)
      near.disconnect()
      seen.disconnect()
      resized.disconnect()
      themed.disconnect()
      removeEventListener("pointermove", move)
      document.removeEventListener("visibilitychange", run)
      coast?.dispose()
    }
  }, [root, back, front, scroll, flip])
}
