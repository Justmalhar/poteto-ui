// Facts read straight from a component's source, for the Accessibility and Motion sections of its page.
// Only what the code literally says is reported: roles, aria attributes, handled keys, primitives,
// curves, durations, springs and the reduced motion branch. Nothing is inferred.

const unique = (values: string[]) => [...new Set(values)].sort()
const all = (code: string, pattern: RegExp) => [...code.matchAll(pattern)].map((match) => match[1])

// The roles ARIA 1.2 defines. Components also take a role prop for chat and team roles, such as "assistant" or "owner".
const ARIA_ROLES = new Set(
  "alert alertdialog application article banner blockquote button caption cell checkbox code columnheader combobox complementary contentinfo definition deletion dialog directory document emphasis feed figure form generic grid gridcell group heading img insertion link list listbox listitem log main marquee math menu menubar menuitem menuitemcheckbox menuitemradio meter navigation none note option paragraph presentation progressbar radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator slider spinbutton status strong subscript superscript switch tab table tablist tabpanel term textbox time timer toolbar tooltip tree treegrid treeitem".split(" ")
)

const KEY_NAMES = new Set(["Enter", "Escape", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown", "Backspace", "Delete"])

// Key names count only on lines that test a key (event.key, a switch case), in files with a key handler.
function handledKeys(source: string) {
  if (!/onKeyDown|onKeyUp|["']keydown["']/.test(source)) return []
  const lines = source.split("\n").filter((line) => /\bkey\b|\.key|case\s/i.test(line))
  return lines.flatMap((line) => [
    ...all(line, /["']([A-Za-z]+)["']/g).filter((name) => KEY_NAMES.has(name)),
    ...all(line, /\.key(?:\.toLowerCase\(\))?\s*={2,3}\s*["']([a-z])["']/g).map((letter) => letter.toUpperCase()),
    ...(/\.key\s*={2,3}\s*["'] ["']/.test(line) ? ["Space"] : []),
  ])
}

export type AccessibilityFacts = { roles: string[]; aria: string[]; keys: string[]; primitives: string[] }

export function accessibilityFacts(sources: string[]): AccessibilityFacts | null {
  const code = sources.join("\n")
  const roles = unique(all(code, /\brole(?:=|:\s*)\{?\s*["']([a-z]+)["']/g).filter((role) => ARIA_ROLES.has(role)))
  // JSX attributes (aria-label=) and quoted object keys ("aria-label":), not Tailwind aria-* variants.
  const aria = unique([...all(code, /\s(aria-[a-z]+)=/g), ...all(code, /["'](aria-[a-z]+)["']\s*:/g)])
  const keys = unique(sources.flatMap(handledKeys))
  const primitives = unique(all(code, /from ["']@base-ui\/react\/([a-z-]+)["']/g).filter((name) => !["merge-props", "use-render", "direction-provider"].includes(name)))
    .map((name) => name.replace(/(^|-)([a-z])/g, (_, dash: string, letter: string) => (dash ? " " : "") + letter.toUpperCase()))
  return roles.length || aria.length || keys.length || primitives.length ? { roles, aria, keys, primitives } : null
}

// Tailwind curve utilities and the DESIGN.md token each one maps to.
const CURVES: Record<string, string> = {
  "out-soft": "--pt-ease-out",
  pop: "--pt-ease-pop",
  spring: "--pt-ease-spring",
  fold: "--pt-ease-fold",
  squeeze: "--pt-ease-squeeze",
  drain: "--pt-ease-drain",
}

export type MotionFacts = { curves: string[]; durations: string[]; springs: string[]; keyframes: string[]; reduced: string[] }

export function motionFacts(sources: string[]): MotionFacts | null {
  const code = sources.join("\n")
  const curves = unique([
    ...all(code, /\bease-(out-soft|pop|spring|fold|squeeze|drain)\b/g).map((name) => CURVES[name]),
    ...all(code, /(--pt-ease-[a-z]+)/g),
  ])
  const durations = unique([...all(code, /duration-\[(\d+ms)\]/g), ...all(code, /(--pt-dur-[a-z]+)/g)]).sort((a, b) => parseInt(a) - parseInt(b))
  const springs = unique([...code.matchAll(/stiffness:\s*(\d+),\s*damping:\s*(\d+)/g)].map((match) => `stiffness ${match[1]}, damping ${match[2]}`))
  const keyframes = unique([...all(code, /\banimate-(blink|drift|shimmer|pulse|spin|ping|bounce)\b/g), ...(/\btext-shimmer\b/.test(code) ? ["text-shimmer"] : [])])
  const reduced = [
    /motion-reduce:/.test(code) && "motion-reduce variants",
    /motion-safe:/.test(code) && "motion-safe variants",
    /prefers-reduced-motion/.test(code) && "a prefers-reduced-motion query",
    /useReducedMotion/.test(code) && "useReducedMotion from motion/react",
  ].filter((entry): entry is string => Boolean(entry))
  const moves = curves.length || durations.length || springs.length || keyframes.length
  return moves ? { curves, durations, springs, keyframes, reduced } : null
}
