type Aspect = "1:1" | "3:4" | "16:9"
type Style = "cinematic" | "watercolor" | "flat" | "neon"
type RunKind = "generate" | "vary" | "upscale"

type StudioImage = { id: string; seed: number; ms: number }
type Run = {
  id: string
  prompt: string
  aspect: Aspect
  style: Style
  kind: RunKind
  images: StudioImage[]
}
type Session = { id: string; title: string; when: string; runs: Run[] }

const ASPECTS: { value: Aspect; label: string }[] = [
  { value: "1:1", label: "1:1" },
  { value: "3:4", label: "3:4" },
  { value: "16:9", label: "16:9" },
]

const STYLES: { value: Style; label: string; description: string }[] = [
  { value: "cinematic", label: "Cinematic", description: "Soft light and deep haze" },
  { value: "watercolor", label: "Watercolor", description: "Washes that bleed into paper" },
  { value: "flat", label: "Flat", description: "Clean shapes, no texture" },
  { value: "neon", label: "Neon", description: "Glowing lines after dark" },
]

const COUNTS = ["1", "2", "3", "4"].map((value) => ({ value, label: value === "1" ? "1 image" : `${value} images` }))

const ASPECT_CLASS: Record<Aspect, string> = { "1:1": "aspect-square", "3:4": "aspect-[3/4]", "16:9": "aspect-video" }
const SIZE: Record<Aspect, [number, number]> = { "1:1": [600, 600], "3:4": [600, 800], "16:9": [800, 450] }

const KIND_LABEL: Record<RunKind, string | null> = { generate: null, vary: "Variations", upscale: "Upscaled 2x" }

function hash(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Words in the prompt pull the base hue, so "ocean" reads blue and "desert" reads warm on every seed.
const MOODS: [RegExp, number][] = [
  [/ocean|sea|harbor|harbour|lake|rain|ice|glacier/i, 212],
  [/forest|garden|moss|jungle|meadow|tea|matcha/i, 140],
  [/desert|dune|sunset|autumn|fire|coffee|clay/i, 24],
  [/night|neon|city|space|galaxy|cyber/i, 258],
  [/flower|blossom|candy|rose|peach/i, 330],
]

const hsl = (h: number, s: number, l: number) => `hsl(${Math.round(((h % 360) + 360) % 360)} ${s}% ${l}%)`

function ridge(r: () => number, w: number, h: number, base: number, amp: number) {
  const steps = 3 + Math.floor(r() * 5)
  let d = `M0 ${h}L0 ${base}`
  for (let i = 1; i <= steps; i++) {
    const x = (w / steps) * i
    const cx = x - w / steps / 2
    d += `Q${cx.toFixed(0)} ${(base - amp * (0.4 + r())).toFixed(0)} ${x.toFixed(0)} ${(base - amp * r() * 0.6).toFixed(0)}`
  }
  return `${d}L${w} ${h}Z`
}

/** Draws a stand-in "generated" image from the prompt and seed, so the studio fetches nothing and renders the same on every load. */
function paint(prompt: string, seed: number, style: Style, aspect: Aspect) {
  const [w, h] = SIZE[aspect]
  const r = rng(seed ^ hash(prompt))
  const mood = MOODS.find(([re]) => re.test(prompt))?.[1]
  const hue = (mood ?? hash(prompt) % 360) + (r() - 0.5) * 40
  const night = style === "neon" || /night|space|galaxy/i.test(prompt)
  const sunX = w * (0.2 + r() * 0.6)
  const sunY = h * (0.22 + r() * 0.2)
  const sunR = Math.min(w, h) * (0.08 + r() * 0.08)
  const layers = [0.56, 0.68, 0.78, 0.9].map((f, i) => ({ d: ridge(r, w, h, h * (f + r() * 0.05), h * (0.18 - i * 0.04)), i }))

  const sky = night
    ? [hsl(hue + 20, 60, 8), hsl(hue, 55, 20), hsl(hue - 30, 70, 34)]
    : [hsl(hue + 30, 70, 82), hsl(hue, 65, 70), hsl(hue - 25, 80, 76)]
  const land = (i: number) => (night ? hsl(hue + 10, 40, 17 - i * 3) : hsl(hue - 10 + i * 8, style === "flat" ? 45 : 35, 61 - i * 12))
  const sun = night ? hsl(hue + 160, 90, 75) : hsl(hue + 40, 95, 94)

  let body = ""
  let defs = `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>`

  if (style === "watercolor") {
    defs += `<filter id="b"><feGaussianBlur stdDeviation="${(w / 60).toFixed(1)}"/></filter>`
    body += `<rect width="${w}" height="${h}" fill="${hsl(hue + 30, 40, 95)}"/><rect width="${w}" height="${h}" fill="url(#s)" opacity=".55"/>`
    for (let i = 0; i < 7; i++) {
      body += `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h * 0.7).toFixed(0)}" r="${(Math.min(w, h) * (0.12 + r() * 0.18)).toFixed(0)}" fill="${hsl(hue + (r() - 0.5) * 90, 70, 70)}" opacity=".35" filter="url(#b)"/>`
    }
    body += `<circle cx="${sunX.toFixed(0)}" cy="${sunY.toFixed(0)}" r="${sunR.toFixed(0)}" fill="${sun}" opacity=".9" filter="url(#b)"/>`
    body += layers.map(({ d, i }) => `<path d="${d}" fill="${land(i)}" opacity="${0.45 + i * 0.15}" filter="url(#b)"/>`).join("")
  } else if (style === "neon") {
    defs += `<filter id="g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="x"/><feMerge><feMergeNode in="x"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
    body += `<rect width="${w}" height="${h}" fill="url(#s)"/>`
    for (let i = 0; i < 40; i++) body += `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h * 0.55).toFixed(0)}" r="${(r() * 1.6 + 0.4).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`
    body += `<circle cx="${sunX.toFixed(0)}" cy="${sunY.toFixed(0)}" r="${sunR.toFixed(0)}" fill="none" stroke="${sun}" stroke-width="4" filter="url(#g)"/>`
    body += layers
      .map(({ d, i }) => `<path d="${d}" fill="${land(i)}" stroke="${hsl(hue + 150 + i * 40, 95, 62)}" stroke-width="3" filter="url(#g)"/>`)
      .join("")
  } else {
    body += `<rect width="${w}" height="${h}" fill="url(#s)"/>`
    if (style === "cinematic") {
      defs += `<radialGradient id="v" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient><filter id="b"><feGaussianBlur stdDeviation="${(sunR / 2).toFixed(1)}"/></filter>`
      body += `<circle cx="${sunX.toFixed(0)}" cy="${sunY.toFixed(0)}" r="${(sunR * 2.4).toFixed(0)}" fill="${sun}" opacity=".55" filter="url(#b)"/>`
    }
    body += `<circle cx="${sunX.toFixed(0)}" cy="${sunY.toFixed(0)}" r="${sunR.toFixed(0)}" fill="${sun}"/>`
    body += layers.map(({ d, i }) => `<path d="${d}" fill="${land(i)}"/>`).join("")
    if (style === "cinematic") body += `<rect width="${w}" height="${h}" fill="url(#v)"/>`
  }

  if (/coffee|espresso/i.test(prompt)) {
    const x = w * (0.32 + r() * 0.36)
    const y = h * (0.65 + r() * 0.15)
    const scale = Math.min(w, h) / 440
    const cup = hsl(hue + 28, 86, 94)
    body += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(2)})">
      <ellipse cy="39" rx="66" ry="7" fill="${land(3)}" opacity=".48"/>
      <path d="M33 -18C76 -27 60 19 30 15" stroke="${cup}" stroke-width="8" fill="none"/>
      <path d="M-42 -25H42Q41 27 18 34H-18Q-41 27 -42 -25" fill="${cup}"/>
      <ellipse cy="-25" rx="42" ry="10" fill="${cup}"/>
      <ellipse cy="-24" rx="36" ry="7" fill="${land(3)}"/>
      <path d="M-13 -48q-11 -12 0 -24t0 -24M8 -48q-11 -12 0 -24t0 -24" stroke="${cup}" stroke-width="4" stroke-linecap="round" opacity=".8" fill="none"/>
    </g>`
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const seedFor = (prompt: string, salt: string) => hash(`${prompt}:${salt}`) % 1_000_000_000

function makeRun(id: string, prompt: string, aspect: Aspect, style: Style, count: number, kind: RunKind = "generate", base?: number): Run {
  const ms = kind === "upscale" ? 5200 : 3400
  return {
    id,
    prompt,
    aspect,
    style,
    kind,
    images: Array.from({ length: count }, (_, i) => ({
      id: `${id}-${i}`,
      seed: kind === "upscale" && base !== undefined ? base : seedFor(prompt, `${id}-${i}`),
      ms: ms + i * 420,
    })),
  }
}

const SESSIONS: Session[] = [
  {
    id: "s1",
    title: "Coffee label",
    when: "Today",
    runs: [
      makeRun("r1", "Desert dunes at sunset behind a small coffee cup, label art", "3:4", "flat", 4),
      makeRun("r2", "Warm clay hills under a big low sun, quiet morning", "1:1", "cinematic", 2),
    ],
  },
  {
    id: "s2",
    title: "Album cover",
    when: "Yesterday",
    runs: [
      makeRun("r3", "City skyline at night, neon ridges, synth album cover", "1:1", "neon", 4),
      makeRun("r4", "Galaxy over a dark lake, glowing outlines", "16:9", "neon", 2),
    ],
  },
  {
    id: "s3",
    title: "Garden poster",
    when: "Dec 12",
    runs: [makeRun("r5", "Spring garden in soft watercolor, peach blossoms", "3:4", "watercolor", 3)],
  },
]

const PROMPT_IDEAS = [
  "Ocean cliffs in morning fog",
  "Matcha field under a pale moon",
  "Autumn forest, flat poster",
]

export { ASPECTS, ASPECT_CLASS, COUNTS, KIND_LABEL, PROMPT_IDEAS, SESSIONS, STYLES, makeRun, paint }
export type { Aspect, Run, RunKind, Session, Style, StudioImage }
