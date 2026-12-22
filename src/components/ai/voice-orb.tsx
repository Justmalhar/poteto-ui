"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking" | "muted" | "ended"
type Phase = Exclude<VoiceOrbState, "muted">

const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

// Speech, roughly: syllables inside phrases. Deterministic so the orb needs no randomness.
const speech = (t: number) => Math.abs(Math.sin(t * 6.1) * Math.sin(t * 1.9 + 0.7)) * (Math.sin(t * 0.9) > -0.6 ? 1 : 0.15)

function useLevel(active: boolean) {
  const [level, setLevel] = React.useState(0)
  React.useEffect(() => {
    if (!active) return
    const start = performance.now()
    const timer = setInterval(() => setLevel(speech((performance.now() - start) / 1000)), 90)
    return () => {
      clearInterval(timer)
      setLevel(0)
    }
  }, [active])
  return level
}

// How fast the clouds flow and how hard they churn, per phase and voice level.
const FLOW: Record<Phase, (level: number) => { speed: number; energy: number }> = {
  idle: () => ({ speed: 0.25, energy: 0 }),
  listening: (l) => ({ speed: 0.6 + l * 1.2, energy: l * 0.8 }),
  thinking: () => ({ speed: 1.7, energy: 0.45 }),
  speaking: (l) => ({ speed: 0.7 + l * 1.6, energy: l }),
  ended: () => ({ speed: 0, energy: 0 }),
}

const VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

// A sky that runs from white at the top to the orb colour at the bottom, with drifting clouds
// where the two meet. The clouds are warped value noise, stretched sideways so they read as wisps.
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_size;
uniform float u_time;
uniform float u_energy;
uniform vec3 u_tint;

float lattice(vec2 c) {
  return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453);
}

float noise(vec2 x) {
  vec2 c = floor(x);
  vec2 f = x - c;
  f = f * f * (3.0 - 2.0 * f);
  float top = mix(lattice(c + vec2(0.0, 1.0)), lattice(c + vec2(1.0, 1.0)), f.x);
  float bottom = mix(lattice(c), lattice(c + vec2(1.0, 0.0)), f.x);
  return mix(bottom, top, f.y);
}

float clouds(vec2 x) {
  float sum = 0.0;
  float weight = 0.5;
  for (int octave = 0; octave < 3; octave++) {
    sum += weight * noise(x);
    x = vec2(x.x * 1.7 - x.y * 1.3, x.x * 1.3 + x.y * 1.7) + 9.3;
    weight *= 0.52;
  }
  return sum / 0.92;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_size;
  float edge = 1.0 - smoothstep(0.5 - 1.5 / u_size.y, 0.5, distance(uv, vec2(0.5)));
  if (edge <= 0.0) { gl_FragColor = vec4(0.0); return; }

  float t = u_time;
  vec2 wander = vec2(sin(t * 0.9) + 0.5 * sin(t * 2.3 + 0.4), cos(t * 0.7) + 0.5 * cos(t * 1.9 + 1.7)) * 0.6;
  vec2 p = vec2(uv.x * 1.5, uv.y * 0.95) + wander;
  vec2 bend = vec2(clouds(p + wander * 1.3 + vec2(1.7, 4.1)), clouds(p - wander + vec2(6.4, 2.6)));
  float f = clouds(p + (1.0 + u_energy * 0.3) * bend);

  // Clouds fade out toward the bottom so the colour pools there, as in the sky the orb is drawn from.
  float shade = clamp(1.08 - uv.y + (f - 0.5) * (1.1 + u_energy * 0.25) * smoothstep(0.02, 0.34, uv.y), 0.0, 1.0);

  vec3 white = vec3(0.985, 0.995, 1.0);
  vec3 col = mix(white, mix(white, u_tint, 0.48), smoothstep(0.26, 0.5, shade));
  col = mix(col, u_tint, smoothstep(0.62, 0.94, shade));

  gl_FragColor = vec4(col * edge, edge);
}
`

// Below this width the CSS gradient reads the same and costs no WebGL context.
const MIN_SHADER_PX = 48

// Resolve any CSS colour the element computes (hex, oklab, color-mix) to 0..1 RGB.
function readTint(el: HTMLElement): [number, number, number] {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!ctx) return [0.24, 0.48, 1]
  ctx.fillStyle = getComputedStyle(el).color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

function build(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "a_position")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  return {
    size: gl.getUniformLocation(program, "u_size"),
    time: gl.getUniformLocation(program, "u_time"),
    energy: gl.getUniformLocation(program, "u_energy"),
    tint: gl.getUniformLocation(program, "u_tint"),
  }
}

type Flow = { speed: number; energy: number; still: boolean }

// Draws the clouds. Speed and energy ease toward each new target so state changes never jump.
// Each run makes its own canvas, so a remount never inherits a context the last cleanup released.
function useClouds(hostRef: React.RefObject<HTMLSpanElement | null>, flow: Flow, tintKey: string) {
  const target = React.useRef(flow)
  const wake = React.useRef<() => void>(() => {})
  const retint = React.useRef<() => void>(() => {})

  React.useEffect(() => {
    target.current = flow
    wake.current()
  }, [flow])

  React.useEffect(() => {
    retint.current()
  }, [tintKey])

  React.useEffect(() => {
    const host = hostRef.current
    if (!host || host.clientWidth < MIN_SHADER_PX) return
    const canvas = document.createElement("canvas")
    canvas.className = "absolute inset-0 size-full opacity-0 transition-opacity duration-[420ms] data-ready:opacity-100"
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true })
    const u = gl && build(gl)
    if (!gl || !u) return
    host.prepend(canvas)

    let raf = 0
    let last = 0
    let time = 0
    let visible = true
    let speed = target.current.speed
    let energy = target.current.energy

    const tint = () => gl.uniform3f(u.tint, ...readTint(host))
    const draw = () => {
      gl.uniform1f(u.time, time)
      gl.uniform1f(u.energy, energy)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      canvas.dataset.ready = ""
    }
    const frame = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000
      last = now
      const goal = target.current
      speed += (goal.speed - speed) * Math.min(1, dt * 2.5)
      energy += (goal.energy - energy) * Math.min(1, dt * 4)
      time += dt * speed
      draw()
      raf = visible && !goal.still ? requestAnimationFrame(frame) : 0
    }
    const start = () => {
      if (raf) return
      if (target.current.still) return draw()
      if (!visible) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    const resize = () => {
      const px = Math.round(host.clientWidth * Math.min(window.devicePixelRatio || 1, 2))
      canvas.width = canvas.height = px
      gl.viewport(0, 0, px, px)
      gl.uniform2f(u.size, px, px)
      draw()
    }
    const sizer = new ResizeObserver(resize)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    const lost = (e: Event) => {
      e.preventDefault()
      cancelAnimationFrame(raf)
      raf = 0
      delete canvas.dataset.ready
    }

    wake.current = start
    retint.current = () => {
      tint()
      draw()
    }
    tint()
    resize()
    sizer.observe(host)
    seen.observe(host)
    canvas.addEventListener("webglcontextlost", lost)
    start()

    return () => {
      cancelAnimationFrame(raf)
      sizer.disconnect()
      seen.disconnect()
      wake.current = () => {}
      retint.current = () => {}
      canvas.remove()
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    }
  }, [hostRef])
}

type VoiceOrbProps = React.ComponentProps<"div"> & {
  state: VoiceOrbState
  level?: number
  muted?: boolean
  label?: string
  color?: string
}

function VoiceOrb({ state, level: levelProp, muted: mutedProp = false, label, color = "#1a73f2", className, style, ...props }: VoiceOrbProps) {
  const reduce = !!useReducedMotion()
  const muted = mutedProp || state === "muted"
  const phase: Phase = state === "muted" ? "idle" : state
  const voiced = phase === "listening" || phase === "speaking"
  // Without a level from a real mic or player, the orb follows a made up speech rhythm.
  const simulated = useLevel(!reduce && voiced && levelProp === undefined)
  const level = levelProp === undefined ? simulated : Math.max(0, Math.min(1, levelProp))

  const { speed, energy } = FLOW[phase](level)
  const flow = React.useMemo(() => ({ speed, energy, still: reduce || speed === 0 }), [speed, energy, reduce])
  const hostRef = React.useRef<HTMLSpanElement>(null)
  useClouds(hostRef, flow, color)

  // Same on server and client; reduced motion only drops the transition, so hydration never disagrees.
  const scale = voiced ? 0.95 + level * 0.1 : phase === "thinking" ? 0.93 : phase === "ended" ? 0.86 : 1

  return (
    <div
      data-slot="voice-orb"
      data-phase={phase}
      data-state={state}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("group/orb relative grid aspect-square place-items-center", className)}
      style={{ "--orb-color": color, ...style } as React.CSSProperties}
      {...props}
    >
      <motion.span
        ref={hostRef}
        className={cn(
          "relative block size-[82%] overflow-hidden rounded-full transition-[filter,opacity] duration-[420ms] [color:var(--orb-color)]",
          // The sky is white at the top, so a hairline keeps the circle whole on a white slab.
          "after:absolute after:inset-0 after:rounded-full after:shadow-ring-inset",
          // What shows before the shader draws, without WebGL, and at small sizes: the same sky, without the clouds.
          "bg-[linear-gradient(to_bottom,white_18%,color-mix(in_oklab,var(--orb-color)_48%,white)_46%,var(--orb-color)_78%)]",
          (muted || phase === "ended") && "opacity-45 saturate-0"
        )}
        initial={false}
        animate={{ scale }}
        transition={reduce ? { duration: 0 } : snappy}
      >
      </motion.span>
      {/* Reduced motion keeps the state without travel: a ring that only appears while the mic is open. */}
      <span className="absolute inset-[3%] hidden rounded-full opacity-0 shadow-[0_0_0_3px_var(--orb-color)] group-data-[phase=listening]/orb:opacity-100 group-data-[phase=speaking]/orb:opacity-50 motion-reduce:block" />
    </div>
  )
}

export { VoiceOrb }
export type { VoiceOrbProps, VoiceOrbState }
