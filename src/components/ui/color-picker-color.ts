// Color math for the picker. Pure functions, so it can be tested alone.

/** h is 0 to 360. s, v and a are 0 to 1. */
type Hsva = { h: number; s: number; v: number; a: number }
type Rgb = [number, number, number]

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

function hsvToRgb({ h, s, v }: Pick<Hsva, "h" | "s" | "v">): Rgb {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return [channel(5), channel(3), channel(1)]
}

function rgbToHsv([r, g, b]: Rgb): Pick<Hsva, "h" | "s" | "v"> {
  const max = Math.max(r, g, b)
  const range = max - Math.min(r, g, b)
  const turn = range === 0 ? 0 : max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4
  return { h: turn * 60, s: max === 0 ? 0 : range / max, v: max / 255 }
}

/** Reads 3, 4, 6 or 8 digits, with or without the hash. Returns null for anything else. */
function parseHex(text: string): Hsva | null {
  const digits = text.trim().replace(/^#/, "")
  if (!/^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(digits)) return null
  const full = digits.length < 6 ? digits.replace(/./g, "$&$&") : digits
  const [r, g, b, a = 255] = full.match(/../g)!.map((pair) => parseInt(pair, 16))
  return { ...rgbToHsv([r, g, b]), a: a / 255 }
}

const pair = (value: number) => Math.round(value).toString(16).padStart(2, "0")

/** Six digits, or eight when the color is see-through. */
function toHex(color: Hsva) {
  const alpha = pair(color.a * 255)
  return `#${hsvToRgb(color).map(pair).join("")}${alpha === "ff" ? "" : alpha}`
}

/** Takes in a color from outside. A grey has no hue and black has no saturation, so those stay as they were. */
function keepHue(next: Hsva, last: Hsva): Hsva {
  if (next.v === 0) return { ...next, h: last.h, s: last.s }
  if (next.s === 0) return { ...next, h: last.h }
  return next
}

const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The WCAG contrast ratio, 1 to 21. A see-through color is measured as it looks on the background. */
function contrast(color: Hsva, background: Hsva) {
  const under = hsvToRgb(background)
  const over = hsvToRgb(color).map((value, i) => value * color.a + under[i] * (1 - color.a)) as Rgb
  const [light, dark] = [luminance(over), luminance(under)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

/** The nearest color of the same hue that reaches `target`, or null when the background allows none. */
function nearestReadable(color: Hsva, background: Hsva, target = 4.5): Hsva | null {
  const steps = Array.from({ length: 100 }, (_, i) => (i + 1) / 100)
  const darker = steps.map((t) => ({ ...color, v: color.v * (1 - t) }))
  // Brightness runs out first, then saturation gives way to white.
  const lighter = steps.map((t) => ({ ...color, v: Math.min(1, color.v + t), s: color.s * (1 - Math.max(0, color.v + t - 1) / (color.v || 1)) }))
  const first = (list: Hsva[]) => list.findIndex((candidate) => contrast(parseHex(toHex(candidate))!, background) >= target)
  const down = first(darker)
  const up = first(lighter)
  if (down < 0 && up < 0) return null
  return up < 0 || (down >= 0 && down <= up) ? darker[down] : lighter[up]
}

export { clamp, contrast, hsvToRgb, keepHue, nearestReadable, parseHex, rgbToHsv, toHex }
export type { Hsva, Rgb }
