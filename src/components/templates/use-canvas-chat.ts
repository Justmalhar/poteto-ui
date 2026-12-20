"use client"

import * as React from "react"
import { ARTIFACTS, type ArtifactScript, type Variant, type VariantKey } from "@/components/templates/canvas-chat-data"
import { advanceWords } from "@/components/templates/stream-words"

type VersionStatus = "streaming" | "done" | "stopped"
type ArtifactVersion = { variant: Variant; shown: number; status: VersionStatus }
type Artifact = { id: string; script: ArtifactScript; versions: ArtifactVersion[] }
type CanvasTurn =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; artifactId: string; version: number; edit: boolean }
type CanvasView = { artifactId: string; version: number }

const THINK_MS = 700
const TICK_MS = 40

let seq = 0
const nextId = (prefix: string) => `${prefix}${++seq}`

const SHORTER = /short|brief|concise|trim|cut|tighter|less/i

function pickEditVariant(prompt: string, current: VariantKey): VariantKey {
  if (SHORTER.test(prompt)) return "short"
  return current === "alt" ? "base" : "alt"
}

function useCanvasChat() {
  const [turns, setTurns] = React.useState<CanvasTurn[]>([])
  const [artifacts, setArtifacts] = React.useState<Artifact[]>([])
  const [thinking, setThinking] = React.useState(false)
  const [view, setView] = React.useState<CanvasView | null>(null)
  const [open, setOpen] = React.useState(false)
  const pending = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  // The send timeout reads these after the think delay, by which time the user may have switched version or artifact.
  const latest = React.useRef({ view, artifacts })
  React.useEffect(() => {
    latest.current = { view, artifacts }
  })

  const streaming = artifacts.some((a) => a.versions.some((v) => v.status === "streaming"))
  const busy = thinking || streaming

  React.useEffect(() => {
    if (!streaming) return
    const timer = setInterval(() => {
      setArtifacts((prev) =>
        prev.map((a) => ({
          ...a,
          versions: a.versions.map((v) => {
            if (v.status !== "streaming") return v
            const shown = advanceWords(v.variant.content, v.shown, 3)
            return shown >= v.variant.content.length ? { ...v, shown, status: "done" } : { ...v, shown }
          }),
        }))
      )
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [streaming])

  React.useEffect(() => () => clearTimeout(pending.current), [])

  const send = (text: string) => {
    const prompt = text.trim()
    if (!prompt || busy) return
    setTurns((prev) => [...prev, { id: nextId("u"), role: "user", text: prompt }])
    setThinking(true)
    clearTimeout(pending.current)
    pending.current = setTimeout(() => {
      setThinking(false)
      const { view, artifacts } = latest.current
      const active = view && artifacts.find((a) => a.id === view.artifactId)
      const named = ARTIFACTS.find((script) => script.keywords.test(prompt))
      const edit = active && (!named || named.id === active.script.id) ? active : undefined

      if (edit) {
        const shownKey = edit.versions[view!.version].variant.key
        const variant = edit.script.variants[pickEditVariant(prompt, shownKey)]
        const index = edit.versions.length
        setArtifacts((prev) =>
          prev.map((a) => (a.id === edit.id ? { ...a, versions: [...a.versions, { variant, shown: 0, status: "streaming" }] } : a))
        )
        setTurns((prev) => [...prev, { id: nextId("a"), role: "assistant", artifactId: edit.id, version: index, edit: true }])
        setView({ artifactId: edit.id, version: index })
      } else {
        const script = named ?? ARTIFACTS[0]
        const artifact: Artifact = { id: nextId("art"), script, versions: [{ variant: script.variants.base, shown: 0, status: "streaming" }] }
        setArtifacts((prev) => [...prev, artifact])
        setTurns((prev) => [...prev, { id: nextId("a"), role: "assistant", artifactId: artifact.id, version: 0, edit: false }])
        setView({ artifactId: artifact.id, version: 0 })
      }
      setOpen(true)
    }, THINK_MS)
  }

  const stop = () => {
    if (thinking) {
      clearTimeout(pending.current)
      setThinking(false)
      return
    }
    setArtifacts((prev) =>
      prev.map((a) => ({ ...a, versions: a.versions.map((v) => (v.status === "streaming" ? { ...v, status: "stopped" } : v)) }))
    )
  }

  const show = (artifactId: string, version: number) => {
    setView({ artifactId, version })
    setOpen(true)
  }

  const reset = () => {
    clearTimeout(pending.current)
    setThinking(false)
    setTurns([])
    setArtifacts([])
    setView(null)
    setOpen(false)
  }

  const artifact = view ? artifacts.find((a) => a.id === view.artifactId) : undefined

  return {
    turns,
    artifacts,
    thinking,
    busy,
    open,
    setOpen,
    artifact,
    version: view?.version ?? 0,
    send,
    stop,
    show,
    reset,
  }
}

export { useCanvasChat }
export type { Artifact, ArtifactVersion, CanvasTurn, VersionStatus }
