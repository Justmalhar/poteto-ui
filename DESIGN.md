# Poteto UI Design System

Poteto UI is a shadcn-style registry of tastefully made components for AI chat interfaces. It has two layers: an owned base component library equivalent to shadcn, and AI elements (threads, composers, streaming output, tool calls, reasoning, context, voice) built only from that base. This document is the source of truth for how every component looks, moves, sounds and behaves. If a component disagrees with this file, the component is wrong.

Four references shaped it, each for a different layer. Their MIT-licensed source and captures are in [`reference/`](reference/):

| Reference | What Poteto takes | Source in repo |
|---|---|---|
| [bencho.dev/blocks](https://bencho.dev/blocks) (Lorenzo Cabra, MIT) | The taste: tokens, motion curves, type scale, materials, micro-interactions. Every number in sections 2 to 6 was measured from its source. | `reference/bencho/`, `reference/bencho-grid.jpg` |
| [boardui.com/components](https://www.boardui.com/components) (MIT free tier) | The tiers (Foundations, Base, AI, Generative UI, Templates), the agent components, and the docs site structure. | `reference/boardui/`, `reference/boardui-*.jpg` |
| [assistant-ui.com/elements](https://www.assistant-ui.com/elements) (commercial) | The inventory of AI elements across 14 categories. Ideas only, no code. | none |
| [ui.watermelon.sh/components](https://ui.watermelon.sh/components) | The base component set and the many-demos-per-component docs pattern. | none |

Where Poteto departs from a reference for chat-specific reasons, the departure is called out.

---

## 1. Principles

1. **Quiet chrome, loud content.** Interface chrome is grayscale. The conversation, the data and the user's own presence are the only things that earn color.
2. **Tone before line.** Surfaces separate by tone (a white slab on a warm grey stage), then by a 1px hairline ring if needed. Drop shadows are the last resort, reserved for things that float over content.
3. **One object, one gesture.** A component does one thing and its motion explains that thing: a send button becomes a stop button, a tool card folds its controls out of a corner, a context bar squeezes when compacted. Motion that does not explain state is removed.
4. **Press, don't lift.** Controls answer the pointer by shrinking slightly (`scale: 0.96` on press), never by floating up with a shadow.
5. **Small type, firm weight.** UI text is 13px at weight 500. Hierarchy comes from size steps and ink strength, not from bold weights or color.
6. **Every number is a token.** Radii, durations, curves, ink strengths and heights come from the scales in this file. A one-off value is a bug unless it has a comment explaining the geometry that forced it.
7. **Respect the reader.** Every animated component has a `prefers-reduced-motion` branch, every animated number has a screen-reader twin, every small target has an expanded hit area. Bencho does this on 43 of 44 blocks; Poteto does it on all of them.
8. **Props are the knobs.** Every visual decision a consumer might want to tune (radius, fill, stroke, mono, overshoot, sound) is an optional prop with a default that matches this file.

---

## 2. Color

### 2.1 The ink model

There is one ink (the foreground) and one slab (the surface a component sits on). Every grey in the system is a percentage of ink mixed into slab:

```css
color-mix(in srgb, var(--foreground) 6%, var(--card))
```

Because the mix is computed against the slab, the same token is correct in light and dark mode and on any card color. Never hardcode a grey hex in a component.

### 2.2 Base tokens (shadcn variables)

Poteto uses shadcn's standard variable names so it themes with the host app. Values below are the Poteto defaults.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--background` | `#ffffff` | `#000000` | Page, thread canvas |
| `--foreground` | `#17181a` | `#ffffff` | Ink |
| `--card` | `#ffffff` | `#1a1a1a` | Slab: cards, composer, panels |
| `--card-foreground` | `#17181a` | `#ffffff` | |
| `--popover` | `#ffffff` | `#262626` | Floating layers (one step lighter in dark) |
| `--popover-foreground` | `#17181a` | `#ffffff` | |
| `--primary` | `#17181a` | `#ffffff` | Solid ink pill (Send, primary CTA) |
| `--primary-foreground` | `#ffffff` | `#000000` | |
| `--secondary` | ink 6% | ink 8% | Wash pill (secondary actions, chips) |
| `--secondary-foreground` | `#17181a` | `#ffffff` | |
| `--muted` | ink 6% | ink 8% | User bubble, inline code, tracks |
| `--muted-foreground` | `#6f6e68` | `#8c8c8c` | Secondary text (AA: 5.1:1 light, 5.2:1 on dark card, 4.5:1 on dark popover). On a `muted` fill use `text-ink-3` |
| `--accent` | ink 10% | ink 12% | Hover and pressed wash |
| `--accent-foreground` | `#17181a` | `#ffffff` | |
| `--border` | `rgba(23,24,26,0.08)` | `rgba(255,255,255,0.08)` | Hairline ring (`--pane-edge` in bencho) |
| `--input` | `rgba(23,24,26,0.08)` | `rgba(255,255,255,0.08)` | |
| `--ring` | `rgba(23,24,26,0.45)` | `rgba(255,255,255,0.45)` | Focus ring outer band |
| `--destructive` | `#e5484d` | `#e5484d` | Errors, recording, delete |

### 2.3 Poteto extensions

Registered by the registry `cssVars` under a `--pt-` prefix so they never collide with the host theme, then exposed to Tailwind via `@theme inline`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--pt-stage` | `#f1f1f0` | `#0f0f0f` | The warm grey a slab sits on (docs tiles, sidebars, app shell behind the thread) |
| `--pt-surface` | `#f7f7f6` | `#181818` | Recessed areas inside a page |
| `--pt-ink-2` | `#3c3b37` | `#b4b4b4` | Strong secondary text (assistant prose headings in mono themes) |
| `--pt-ink-3` | `#5c5b56` | `#9a9a9a` | Icons at rest |
| `--pt-ink-5` | `#85847e` | `#6b6b6b` | Decorative only (timestamps beside a visible label, disabled). Not AA for text. |
| `--pt-signal` | `#2231dd` | `#6b78ff` | Links, text selection, the alternate focus ring on dark ink fills |
| `--pt-pick` | `#0d99ff` | `#3aa9ff` | The user's own presence (their orb, their cursor, their selection in a list) |
| `--pt-ok` | `#1f9d55` | `#34d17a` | Success icons |
| `--pt-warn` | `#e09a12` | `#ffbe1a` | Warning icons |
| `--pt-ember` | `#b8431c` | `#ff7a1a` | Rare emphasis (rate limit, cost spike) |

### 2.4 The wash ladder

The only greys a component may use, as ink-into-slab percentages. Named so intent is readable in code.

| Name | Mix | Use |
|---|---|---|
| `wash-faint` | 4% | Quiet wash for an "undo" style secondary to a secondary |
| `wash` | 6% | Chips, user bubble, secondary pills, toasts tucked behind the front one |
| `track` | 8% | Empty tracks: progress, context room left, unfilled dots |
| `wash-firm` | 10% | Hover on a wash control; action pill on a light card |
| `wash-on` | 12% | Pressed or selected wash control |
| `rule` | 16% | Inactive step dots, strong dividers |
| `ink-36` | 36% | Fourth-strength series in mono charts |
| `ink-52` | 52% | Placeholder-level meta on large text only (fails AA under 18px) |
| `ink-64` | 64% | Quiet button label |
| `ink-76` | 76% | Second-strength series in mono charts |

Dimming a sibling to focus another (hover a legend chip, the rest fall back) is `opacity: 0.22`, not a lighter color.

### 2.5 Data and kind palette

Color appears when it carries information. The ordered series below is bencho's (context meter, traffic, budget donut): a clear hue jump at every step, biggest share first.

| Order | Token | Hex | Default kind in Poteto |
|---|---|---|---|
| 1 | `--chart-1` | `#3d7bff` | Chat messages |
| 2 | `--chart-2` | `#d77bf2` | Files and attachments |
| 3 | `--chart-3` | `#ff7a1a` | Tool calls and results |
| 4 | `--chart-4` | `#ffbe1a` | System prompt |
| 5 | `--chart-5` | `#34c759` | Memory and retrieved context |

Every chart-bearing component ships a `mono` prop that swaps the hues for ink strengths, strongest first: 100%, 76%, 54%, 36%, 22%.

Status colors are solid and never faded: success `--pt-ok`, error `--destructive`, warning `--pt-warn`, info `--muted-foreground`.

---

## 3. Typography

### 3.1 Families

| Role | Family | Fallback stack |
|---|---|---|
| UI and prose | Inter | `"Helvetica Neue", Helvetica, Arial, sans-serif` |
| Display (docs hero, empty-state greeting) | Plus Jakarta Sans | `Inter, sans-serif` |
| Code, tokens, IDs | Geist Mono | `ui-monospace, "SF Mono", Menlo, monospace` |

Load with `next/font` and expose as `--font-sans`, `--font-display`, `--font-mono`.

### 3.2 Scale

Measured from bencho: 13px is the most common size, 500 is the most common weight (44 of 57 declarations), and tracking tightens as size grows.

| Token | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| `text-meta` | 11 / 14 | 500 | 0 | Badges, percent pills, counts in corners |
| `text-caption` | 12 / 16 | 500 | 0 | Timestamps, model name under a message, axis labels |
| `text-ui` | 13 / 17 | 500 | 0 | Default control label: chips, menu items, small pills, toast body |
| `text-label` | 14 / 18 | 500 | -0.01em | Buttons, toast title, card subtitles |
| `text-prose` | 15 / 24 | 400 | 0 | Assistant and user message body (Poteto addition: chat reading needs body weight) |
| `text-title` | 16 / 20 | 500 | -0.01em | Card titles, composer input text |
| `text-heading` | 20 / 26 | 500 | -0.02em | Section headings inside a panel |
| `text-figure` | 30 / 32 | 500 | 0 | Big numbers: token count, cost, percentage |
| `text-display` | 52 / 56 | 600 | -0.012em | Docs hero, empty-state greeting (display family) |

Rules:

- Two weights only in UI: 400 for prose, 500 for everything else. 600 is display-only. Never 700.
- Bold inside assistant markdown renders at 600, not 700.
- Numbers that tick (counters, timers, percent while generating) use `font-variant-numeric: tabular-nums` so the layout does not shimmy. Static big figures use proportional numerals; tabular gives a `1` the width of an `8`.
- Text inside a pill or a row truncates with an ellipsis on one line; never wrap a chip.

---

## 4. Space, size and shape

### 4.1 Spacing

4px base. The working set, in order of frequency in bencho: **8, 12, 16, 6, 4, 2, 20**. Gaps between pills are 6 or 8. Card padding is 16 (compact) or 20 (standard). Thread message spacing is 24 between turns, 8 between parts of one turn.

### 4.2 Control heights

| Height | Use |
|---|---|
| 22 | Meta pill (percent, "New" badge) |
| 28 | Action pill inside a card (Retry, Compact, Undo); icon button inside a toast |
| 32 | Chip (suggestion, source, context kind); small icon button |
| 36 | Default button; composer toolbar buttons |
| 42 | Large CTA on an empty card (Generate) |
| 44 | Minimum touch target on mobile, achieved with an `::after` hit-area expansion when the visible control is smaller |
| 56 | Single-line composer; voice-note bar |

### 4.3 Radius

| Token | Value | Use |
|---|---|---|
| `rounded-dot` | 2px | Dots in a field, waveform bars, swatches |
| `rounded-xs` | 6px | Inline code, outer ends of a tall stacked bar |
| `rounded-sm` | 10px | Inner tiles, thumbnails, code block header buttons |
| `rounded-md` | 14px | Code blocks, attachment previews |
| `rounded-lg` | 20px | Cards, message bubbles, toasts, tool cards. The house radius. |
| `rounded-xl` | 28px | Composer, docs gallery tiles, large sheets |
| `rounded-full` | 999px | Every pill, chip, button and avatar. The most used radius in bencho (39 times). |

Nested radius rule: inner radius = outer radius minus the padding between them. A 28px composer with 8px padding holds 20px-radius children or pills. Use `border-radius: inherit` for layers that must trace their parent.

Stacked bar rule: a stacked bar is one shape cut into parts. Round its two outer ends and keep every inner edge square, with a 2px gap between parts (3px on the 40px context bar). Round the fill (`flex gap-0.5 overflow-hidden rounded-full`) and size the parts with `flex-grow`; never put a radius on a part. On a meter the fill sits inside the track, so the last part rounds where the fill ends. The same holds for stacked chart columns: only the outermost segment that has a value is rounded.

### 4.4 Iconography

lucide-react. Sizes **16** (default in controls), **18** (composer toolbar, primary actions), **14** (inside 28px pills), **20** (standalone). `strokeWidth={2}` everywhere. Icons at rest take `--pt-ink-3`; on hover they take full ink. Status icons take their status color, solid.

---

## 5. Elevation and material

### 5.1 Tiers

| Tier | Recipe | Use |
|---|---|---|
| **Flat** | Slab on stage, no edge | Default. A white card on `--pt-stage` needs nothing else. |
| **Ring** | `box-shadow: 0 0 0 1px var(--border)` | Slab on a same-tone background (white card on white thread). A spread shadow, not a `border`, so it never shifts layout and traces any radius. |
| **Inset ring** | `box-shadow: inset 0 0 0 1px var(--border)` | When the ring must stay inside the box (clipped containers, voice note). |
| **Float** | `0 0 0 1px var(--border), 0 8px 24px -12px rgba(var(--pt-shadow-rgb), 0.18)` | Only for layers above content: popovers, menus, the floating composer, toasts. Poteto departure: bencho has no drop shadows, but a menu over prose needs separation. |
| **Glass** | See 5.2 | Only for small layers over moving content or media. |

Every component that can carry a ring exposes `stroke?: boolean`. When `stroke` is false, the ring must be fully absent; a ring that survives "off" reads as a broken control.

### 5.2 Glass

Glass is the Liquid Glass accent of the system, used sparingly and only where something floats over content that scrolls or changes underneath it.

```css
background: color-mix(in srgb, var(--card) 80%, transparent);
backdrop-filter: blur(8px) saturate(150%);
```

Allowed: scroll-to-bottom button over the thread, the composer when it floats over the last message, a percent pill over a generating image, a sticky thread header. Not allowed: cards, bubbles, sidebars, anything at rest on a solid background.

### 5.3 Focus

One focus ring everywhere, drawn as two spread shadows so it follows the radius:

```css
box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--ring);
```

On a solid ink fill (the Send button), swap the outer band to `--pt-signal`. Use `:focus-visible` only. Never remove focus without replacing it.

---

## 6. Motion

### 6.1 Curves

| Token | Value | Use |
|---|---|---|
| `--pt-ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | The default. Presses, fades with movement, layout settles. 53 uses in bencho. |
| `--pt-ease-pop` | `cubic-bezier(0.24, 1.34, 0.38, 1)` | Things arriving with a small overshoot: a chip appears, a message bubble lands, a badge pops. |
| `--pt-ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Chip press feedback, toggles. |
| `--pt-ease-fold` | `cubic-bezier(0.65, 0, 0.2, 1)` | Width and size changes that should read as folding: context bar compaction, composer growing. Slow out of the gate, long to settle. |
| `--pt-ease-squeeze` | `cubic-bezier(0.33, 0, 0.2, 1)` | Keyframed squeeze-and-recover gestures (down at 38%, a touch past at 72%). |
| `--pt-ease-drain` | `cubic-bezier(0.55, 0, 0.75, 0.4)` | Things leaving: an item shrinks away, a cancelled waveform drains. |
| `ease` | browser default | Pure color and opacity transitions. |

### 6.2 Durations

| Token | Value | Use |
|---|---|---|
| `--pt-dur-instant` | 160ms | Color changes, press scale, icon swaps. The most used duration. |
| `--pt-dur-quick` | 220ms | Opacity, small translate, a control leaving. |
| `--pt-dur-base` | 260ms | Chip and dot state changes. |
| `--pt-dur-settle` | 420ms | Width morphs (voice bar expanding), panels opening. |
| `--pt-dur-gesture` | 760ms | A whole choreographed gesture (compaction squeeze). |
| `--pt-dur-fold` | 820ms | Proportional width changes in bars. |

Exits are faster than entrances. Nothing in the UI exceeds 820ms except continuous states (streaming, thinking shimmer, recording blink).

### 6.3 Springs (motion/react)

| Token | Config | Use |
|---|---|---|
| `snappy` | `{ type: "spring", stiffness: 380, damping: 34, mass: 0.7 }` | Layout changes, list reorders, the stop-to-send morph. The default spring. |
| `bouncy` | `{ type: "spring", stiffness: 500, damping: 18, mass: 0.6 }` | Playful arrivals: reaction burst, like heart, avatar joining. |

### 6.4 Interaction rules

- **Press:** `:active { scale: 0.96 }` on every pressable, transition `160ms var(--pt-ease-out)`. Use the `scale` property, not `transform`, so it composes with other transforms.
- **Hover:** background steps one rung up the wash ladder (`wash` to `wash-firm`). Large standalone buttons may also shrink to `0.97`. Nothing lifts.
- **State via data attributes:** drive visuals from `data-state`, `data-on`, `data-dim`, `data-loading`, `data-phase`, not from `:hover` alone. That lets a hover on one part (a dot in a chart) press another part (its legend chip).
- **Restartable keyframes:** to replay a keyframe on each trigger, alternate between two identical keyframe names (`data-wave="a" | "b"`).
- **Morph, don't swap:** when a control changes role (Send to Stop, Record to Playback), keep the element and animate width, radius and content cross-fade inside it. Content inside a morphing container enters with `opacity 240ms ease 80ms` so it appears after the shape has started moving.
- **Odometer numbers:** counts that change (tokens, likes, cost) roll digit by digit in a one-line-tall window with `overflow: hidden`, each digit a wheel.

### 6.5 Reduced motion

Every component ships an `@media (prefers-reduced-motion: reduce)` block. The rule: keep state changes, drop travel. Transitions collapse to `1ms` (or `160ms` for pure fades), keyframed gestures become `animation: none`, shimmers become a static ink-52 label, streaming tokens appear without a fade.

---

## 7. Sound

Optional, off by default, never required to understand state. Poteto ships a Web Audio synth (port of [`reference/bencho/sounds/sounds.ts`](reference/bencho/sounds/sounds.ts), no audio files). Components take `sound?: boolean` and a provider can enable it app-wide. Audio only starts from a user gesture.

Default mapping (tunable per app):

| Event | Sound |
|---|---|
| Message sent | `toss` |
| Response finished | `landed` |
| Tool call approved | `latch` |
| Selection (model picked, chip toggled) | `glint` / `clack` |
| Copy | `tick` |
| Error | `buzz` |
| Compaction | `crinkle` |

Timing rule from bencho: a visual gesture's key moment lands on the sound's transient (the compaction squeeze bottoms out at 38% of 760ms, exactly on the knock).

---

## 8. Accessibility

- Contrast: body and secondary text meet WCAG AA. `ink-52` and `--pt-ink-5` are decorative only.
- Hit areas: any control under 44px gets `::after { content: ""; position: absolute; inset: -12px -4px; }` (an 8px dot is never an 8px target).
- Animated numbers render a visually hidden text twin with the final value.
- Streaming: the message region is `aria-live="polite"` with `aria-busy="true"` while streaming; announce the completed message, not every token.
- Icon-only buttons have `aria-label`. Toggle buttons use `aria-pressed`. Disclosures (reasoning, tool details) use `aria-expanded`.
- Keyboard: Enter sends, Shift+Enter is a newline, Escape stops generation, Up arrow in an empty composer edits the last user message, Tab moves through message actions in DOM order.
- Never convey state by color alone: the context kinds have labels, status icons have shapes.

---

## 9. Layout and responsiveness

- **Thread column:** max width 720px for prose, centered, 16px side padding on mobile, 24px from `md`.
- **Composer:** sticks to the bottom with `env(safe-area-inset-bottom)` padding; floats with the Glass recipe once the thread scrolls beneath it.
- **Breakpoints:** Tailwind defaults. Design mobile first at 375px. Every component must work at 320px wide without horizontal scroll.
- **Touch:** on coarse pointers, hover-revealed controls (message actions, code copy) are always visible at `ink-64` instead of hidden.
- **Docs gallery:** 3-column grid at `lg`, 2 at `md`, 1 below; 12px gap; each tile is `--pt-stage` at `rounded-xl` with the component centered on it at its natural size, exactly like the bencho wall.

---

## 10. Component catalog

The catalog follows BoardUI's tiers, so the library reads the same way its docs do. **Foundations** are the tokens. **Base** components are restyled shadcn primitives that chat surfaces need. **AI Elements** are what makes Poteto a chat library. **Generative UI** components are answer cards an assistant draws inside a message. **Templates** are full pages assembled only from the tiers below them.

Each entry gives anatomy, key specs, states, motion and its source of inspiration. `bencho:` paths are blocks in `reference/bencho/blocks/` (MIT source, portable with attribution). `boardui:` free entries are in `reference/boardui/components/` (MIT source). `boardui (concept):` entries are BoardUI Pro components. Their source is not public and is not ours to copy: borrow the idea only, and design and write it from scratch in Poteto's language.

Release targets: **v0.1** is the minimum to build a complete chat app. **v0.2** adds the agentic layer. **Later** is everything else.

### 10.1 Foundations

| Page | Content | Release |
|---|---|---|
| Color | Section 2: ink model, base tokens, wash ladder, data palette, live light/dark swatches | v0.1 |
| Typography | Section 3: scale rendered live, each step with its token, size, weight, tracking | v0.1 |
| Motion | Section 6: every curve as a playable dot on a track, durations, springs | v0.1 |
| Sound | Section 7: every sound playable, the event mapping | v0.2 |
| Iconography | Section 4.4: sizes and stroke rules | v0.1 |

### 10.2 Base

Poteto owns its base layer the way shadcn does: source files in the registry, built on Base UI primitives, restyled to this file. The set is shadcn's full catalog plus Watermelon UI's Input Mask, so any shadcn screen can be rebuilt in Poteto. Every AI element is composed from these and never reaches for a raw Base UI primitive or a one-off button.

Every base component ships several named demos, the way Watermelon UI shows 10 to 38 variants per component (`Button 1` to `Button 38`, each with a one-line description of exactly what it shows). Poteto's minimum is 4 demos per component, covering default, sizes, states (disabled, loading, invalid), and one composition seen in chat UIs.

Decisions that differ from stock shadcn:

| Component | Poteto decisions | Inspiration |
|---|---|---|
| Button | Pill. Variants `primary` (ink), `secondary` (wash), `outline` (ring tier), `ghost`, `destructive`, `link`. Sizes `xs` 24, `sm` 28, `md` 36, `lg` 42, plus `icon-*` circles. Press `scale: 0.96`. `loading` swaps the label for a spinner without changing width. | bencho slab pills, boardui:base/buttons, Watermelon Button |
| Button Group | Fused pills: shared outer radius, 1px `--border` hairline between segments. | boardui:base/buttons |
| Split Button | One main action, with an arrow for the other ways to do it. | Poteto |
| Badge | 22px meta pill. Variants `wash`, `ink`, `outline`, and status (`ok`, `warn`, `destructive`) as a tinted wash with a solid 6px dot. | boardui:base/badges |
| Input, Input Group, Textarea, Input Mask, Input OTP | 36px, `rounded-sm` (10px), `--input` ring tier, wash fill on hover, ink ring at 45% when focused. Addons sit inside the field. OTP cells are 44px squares that pop in with `--pt-ease-pop`. | bencho:one-time-code, bencho:label-input |
| Select, Combobox, Command, Dropdown Menu, Context Menu, Menubar | Float tier, `rounded-lg`, padding 6, 36px items at `rounded-sm`, highlight slides between items with `snappy`. Shortcuts as Kbd. | bencho:magnet-select |
| Popover, Hover Card, Tooltip | Float tier. Tooltip is `rounded-sm`, `text-ui`, 400ms in, instant out. | |
| Dialog, Alert Dialog, Sheet, Drawer | `rounded-xl`, float tier, scrim `rgba(0,0,0,0.32)`. Dialog enters `scale: 0.98` to 1 over 220ms. Drawer is a bottom sheet with a 36 by 4 grabber. | |
| Card, Item, Empty | Slab at `rounded-lg`, flat on `--pt-stage`, ring tier on `--background`. | bencho slabs |
| Tabs, Toggle, Toggle Group | Segmented: wash track, white slab thumb that slides with `snappy`. In dark the thumb is `rule`, so it sits above the track instead of reading as a hole. Underline tabs slide an ink bar. | bencho:liq-toggle |
| Switch, Checkbox, Radio Group, Slider | Ink when on, `track` when off. Checkbox draws its tick with a path animation over 220ms. Switch thumb stretches on press. | bencho:liq-toggle, bencho:checklist |
| Avatar | Circle, 20 / 24 / 32 / 40, initials on `wash`. Groups overlap by 6 with a 2px `--card` ring. | bencho:huddle |
| Accordion, Collapsible | Separated by space, not rules. Chevron turns 180 degrees in 220ms; height uses `snappy`. | |
| Progress, Spinner, Skeleton | Progress is a 4px `track` with ink fill. Spinner is a 270 degree ink arc on a `track` ring. Skeleton is `track` with a slow ink-4% sheen. | |
| Sonner | Restyled to the bencho toast stack (10.3.21). | bencho:toast-stack |
| Table, Data Table, Pagination | 36px rows, no zebra striping, `--border` hairline between rows, tabular numerals in numeric columns. | boardui:application/data-table |
| Calendar, Date Picker | Day cells 36px circles, today ringed, selected ink, range in `wash`. | |
| Chart | Section 2.5 palette, mono option, hover dims siblings to 0.22. | bencho:stacked-bars |
| Kbd | 20px, `rounded-xs`, wash, `text-meta` mono. | |
| Copy Button, Label Swap, Status Icon | The answer appears where the hand already is. A label changes without the button jumping in width. Every state has its own shape, never color alone. When the browser blocks the clipboard, the text is offered for copying by hand. | beUI (concepts) |
| Confirm Button, Inline Edit, Secret Field, Expandable Text | Work happens in place: a risky action is confirmed inside its button, a name is edited where it stands, a key is never left on screen, long text folds only when it is long. | uiarc, bencho (concepts) |
| Number Field | Reads what people type: `128k`, `$5`, `1,5` and `1,000`. A number out of range stays as typed, says the limit and offers it. It is never changed in silence. | uiarc scrub input (concept) |
| Tag Input | A pasted list splits into tags. A wrong value stays visible, says what is wrong and can be fixed in place. | uiarc (concept) |
| Toolbar | One tab stop, arrow keys inside. Actions that do not fit fold into a More menu, last ones first. | Base UI toolbar |
| File Dropzone | Drop, paste or browse. Every file shows how far it is and why it failed. Retry appears only when trying again can help. | uiarc (concept) |
| Sortable List, Swipe Row | Never by gesture alone: rows also move with the arrow keys, and every swipe action is also in a menu. A move that fails to save goes back, a removed row can be undone. | beUI, uiarc (concepts) |
| Shortcut Recorder | Refuses keys that would block typing, and names the action that already uses a combination. | uiarc (concept) |
| Image Viewer, Image Compare | The picture grows out of its thumbnail and lands back on it. Zoom keeps the point under the pointer. Long screenshots open at a size that can be read. The divider also works with the keys, and holding is never required. | beUI, uiarc (concepts) |
| Audio Trim | The inner edge of a handle is the exact time. Limits are said in words when a handle reaches one. | React Bits, bencho (concepts) |
| Color Picker | Says whether text in the color can be read, and offers the nearest color that can. A grey keeps the hue it had. | uiarc, kobra (concepts) |
| Banner | One line. Urgent news first, and a queue keeps one height so the page does not move. Only an outage that has just started interrupts a screen reader. | uiarc (concept) |
| Sidebar, Resizable, Scroll Area, Separator, Breadcrumb, Navigation Menu, Aspect Ratio, Carousel, Label, Field, Form, Typography | Stock shadcn API with Poteto tokens. Scroll Area adds the 24px Scroll Fade at clipped edges. | boardui:foundations/scroll-fade |

### 10.3 AI Elements

The element inventory follows assistant-ui's Elements catalog, which sorts every state an assistant can be in into 14 categories. assistant-ui sells those elements individually, so Poteto borrows only the inventory and the ideas, never the code. Every element below is designed and written from scratch in this file's language and composed from Poteto Base.

| Category | Elements | v0.1 |
|---|---|---|
| Reasoning | Loader, Agent Thinking, Streaming text, Typing indicator, Reasoning, Reasoning effort, Guardrail notice | Agent Thinking, Streaming text, Typing indicator, Reasoning |
| Messages | Message, Message actions, Branches, Error state, Message queue, Edit message, Feedback dialog, Stopped run, Day separator, Speaker identity, Regenerate with, Confidence marker | Message, Message actions, Branches, Error state, Edit message, Stopped run |
| Tool use | Tool call, Tool group, Run activity, Tool timeline, Terminal block, Code diff, Reviewable diff, File tree, Elicitation form, MCP server panel, Tool failure, Permission grant, Computer use, Code runner | Tool call, Tool approval, Tool failure, Terminal block |
| Knowledge | Web search, Inline citation, Sources, Link preview, Image generation, Image gallery, Retrieval chunks, Document reference, Memory chips, Research report, Map answer | Inline citation, Sources, Link preview |
| Structured output | Data table, Number ticker, Chart, Media player, Web preview, Diagram, Flow graph, Activity graph, Math block, Spec sheet, Comparison card, Timeline, Job progress, Score breakdown | Number ticker |
| Agents | Agent plan, Todo list, Subagent list, Task card, Agent status, Approval card, Option list, Question flow, Recommendation card, Artifact card, Agent card, Handoff, Background runs, Checkpoints, Schedule card | Agent plan, Approval card |
| Observability | Trace waterfall, Cost meter, Quota banner | |
| Composer | Composer, Slash commands, Mentions, Attachments, Model picker, Dictation, Context meter, Draft restore, Context breakdown, Prompt library, Command palette | Composer, Attachments, Model picker |
| Voice | Voice conversation, Read aloud, Voice input | |
| Thread | Thread, Chat panel, Empty state, Scroll anchor, Canvas split, Connection state, Shared conversation, Conversation search, Thread list, Launcher bubble, Assistant modal, Assistant sidebar, Orb | Thread, Empty state, Scroll anchor, Suggestions |
| Renderers | Markdown text, Code block, Syntax highlighter, Mermaid diagram, Math | Markdown text, Code block |
| Generative | Answer cards, 10.4 | |

The specs below cover the core elements. An element without a spec here inherits the patterns of its nearest sibling and must get a spec in this file before it ships.

#### 10.3.1 Thread (v0.1)

Scroll container for turns. Auto-sticks to the bottom while streaming unless the user scrolls up more than 80px; then shows **Scroll to bottom** (36px glass circle, `arrow-down` 16, centered above the composer, enters with `--pt-ease-pop`). Turn gap 24px. Scroll Fade at the top edge.

#### 10.3.2 Message (v0.1)

- **User:** right-aligned bubble, `bg-muted` (wash 6%), `rounded-lg` (20px), padding 10px 16px, `text-prose`, max width 80%. No avatar.
- **Assistant:** no bubble. Prose directly on the background, full column width. Optional 24px avatar or model mark at the top-left on wide screens only.
- **Entrance:** user bubble lands with `translate: 0 8px` to `0` and opacity, 260ms `--pt-ease-pop`. Assistant content does not slide; it streams.

**Delivery:** Message Delivery sits in the footer of the newest user message: sending, waiting, sent, or not sent with a reason and Try again. Long prompts fold with Expandable Text.

#### 10.3.3 Message actions and branch switcher (v0.1)

Copy, regenerate, like, dislike, branch: 28px ghost icon buttons, icons 14, `gap: 2px`, revealed on hover of the turn at `opacity 160ms`, always visible on touch. Like uses the heart burst from `bencho:like`. Copy swaps to a check for 1.6s. Branch switcher reads `‹ 2 / 3 ›` at `text-caption`, tabular numerals. Inspiration: boardui:application/agent-chat (agent-chat-actions).

A thumbs down may open Message Feedback. Reasons and note are optional. Regenerate Menu offers the same model first, then others.

#### 10.3.4 Streaming text (v0.1)

Tokens arrive in chunks; each chunk fades from `opacity: 0` over 160ms `ease`. No per-character typewriter. A trailing caret (2px by 1em, ink, `rounded-dot`) blinks at 1s while streaming and disappears on completion. Markdown renders progressively; an unclosed code fence renders as an open code block, not raw backticks.

#### 10.3.5 Agent Thinking (v0.1)

The status line that sits above the composer while a response is being worked on: indicator, shimmering label, elapsed timer. Inspiration: boardui:application/agent-thinking.

- **Anatomy:** a 16px indicator, the label in `text-ui` with the text shimmer, the elapsed time in `text-caption` Geist Mono with tabular numerals (`9.9s`).
- **Variants:** `wave` (default, a 3 by 3 grid of 3px ink dots with 2px gaps, a diagonal bright band crossing from top-left to bottom-right every 1.4s), `orbit` (same grid, a bright head circling with a fading tail), `pulse` (a single 8px ink dot breathing between 0.4 and 1 opacity), `bars` (three 2px bars, the voice-note waveform in miniature).
- **Shimmer:** a gradient of `--muted-foreground` to ink to `--muted-foreground` sweeping across the label via `background-clip: text`, 3.4s linear (BoardUI's measured speed).
- **Props:** `variant`, `label`, `showTimer`, `shimmer`, `tone: "ink" | "muted"`.
- **Reduced motion:** static grid at ink-36, static label in `--muted-foreground`, timer still counts.

#### 10.3.6 Reasoning (v0.1)

Collapsed: one line, "Thinking" with the shimmer while live, then "Thought for 12s" with a chevron when done. Expanded: reasoning text at `text-ui` in `--muted-foreground`, indented 12px with no left border (indentation and tone only). Expand animates height with the `snappy` spring.

#### 10.3.7 Tool call (v0.1) and Tool approval (v0.2)

A card (`rounded-lg`, `bg-card`, ring tier on the thread background, padding 16). Head: tool icon in a 28px `wash` circle, tool name `text-label`, status at the right: `pending` (shimmer label), `running` (spinner 14), `awaiting-approval`, `done` (`--pt-ok` check), `error` (`--destructive` x). Arguments and result fold under a disclosure as code blocks. Secondary actions (rerun, copy, open) fold out of the top-right corner on hover along an arc, struck from a point inside the card so they emerge from under it (bencho:action-node).

Approval for destructive tools: a slide-to-confirm track (bencho:slide-confirm) or an Approve (primary pill) plus Deny (wash pill) pair at 28px. Keyboard: Enter approves, Escape denies.

An approval covers what is on screen. An edited argument is marked, keeps the agent's value beside it, and changes the button label. Several calls each show their command and can be left out. At zero seconds a request expires and cannot run; the server refuses late answers too.

#### 10.3.8 Composer (v0.1)

`rounded-xl` (28px) slab, ring tier, padding 8. Textarea at `text-title` (16px, which also prevents iOS zoom), auto-grows from one line to 8 lines with `--pt-ease-fold`, placeholder in `--muted-foreground`. Single-line height 52px: 8px padding with 36px circles sitting flush inside it, 10px gap rhythm across the row (BoardUI's proportions, which match Poteto's control heights). The compact toolbar uses a paperclip, optional tools and the action button. With a model picker the default is stacked, with a full-width input above a 32px paperclip and an icon-led model selector on the left. The solid 32px send circle stays on the right and remains disabled until there is text. The stacked card uses a 20px radius. Set `stacked={false}` for the compact layout.

- **Action button:** 36px circle. Empty: `wash` with `arrow-up` at ink-52, disabled. With text: solid `--primary`. Generating: morphs in place to a stop square (12px, `rounded-dot`) in the same circle, spring `snappy`.
- **Drag over:** the whole composer takes `wash` and the ring becomes a 1.5px inset ink ring at 28%.
- **Keyboard:** Enter sends, Shift+Enter newline, Escape stops, Up in an empty composer edits the last message.

Inspiration: boardui:application/agent-chat (agent-composer), boardui (concept): Composer.

**Held:** reconnecting and paused keep the draft editable. One line above it says what happens on send.

#### 10.3.9 Composer Attachments (v0.1)

Tiles land one by one above the textarea, staggered 60ms with `--pt-ease-pop`. Files: 52px tall tile, `rounded-md`, file-type glyph, name truncated in `text-ui`, size and type in `text-caption`. Images: 56px square thumbnails, `rounded-sm`. Each tile carries a 16px upload ring (ink arc on `track`) until done, then the ring resolves into nothing. Remove button (20px glass circle) appears on hover, always on touch. Inspiration: boardui (concept): Composer Attachments.

A failed file says why. Retry appears only when it can help.

#### 10.3.10 Composer Panel (v0.2)

The thin status row under the composer: 28px tall, `text-caption`, ink-64. Left: branch, workspace or project (each a ghost chip with a 14px icon and a chevron if it opens a menu). Right: agent mode (`Agent`, `Ask`, `Plan`), then a compact context ring with percentage. It shows only what is true of the running app. Inspiration: boardui (concept): Composer Panel, boardui:agent-chat status row.

#### 10.3.11 Composer Loader (v0.2)

A light that orbits the composer's rim while the agent works. A band of dash segments on an SVG stroke that traces the composer's own shape (`pathLength` normalized so speed is constant around the corners), drawn at three blur scales: crisp line, tight glow, wide bloom. `active` fades the effect in and out over 450ms.

- **Poteto default `tone="ink"`:** the band is ink at 36% with a soft bloom, quiet enough to sit under the conversation.
- **`tone="spectrum"`:** a conic gradient through `--chart-1` to `--chart-5`, for brands that want the iridescent look.
- **Reduced motion:** a static ring at `rule` strength.

Inspiration: boardui:application/composer-loader (MIT, portable).

#### 10.3.12 Model picker (v0.1)

Wash chip trigger with model name and `chevrons-up-down` 14. Menu: float tier, `rounded-lg`, padding 6. Items 36px `rounded-sm`: name, a `text-caption` descriptor, a check. An optional second row sets effort (`Low`, `Medium`, `High`) as a segmented control. Selection highlight slides with a shared layout animation (`snappy`). Inspiration: bencho:magnet-select, boardui:base/dropdown.

A model that cannot be picked stays, says why and offers the way to unlock it. Long lists get search.

#### 10.3.13 Suggestions (v0.1)

A wrap row of 32px wash chips, `text-ui`, gap 6. Enter staggered by 40ms with `--pt-ease-pop`. Press `scale: 0.975` with `--pt-ease-spring`.

#### 10.3.14 Sources, citations and Web Search (v0.1, Web Search v0.2)

Inline citation: an 18px meta pill with the index, `wash`, tabular numerals; hover opens a popover (float tier) with favicon, title `text-label`, domain `text-caption`. Sources row under a message: overlapping 20px favicons plus a "6 sources" chip.

**Web Search** shows the searches the agent ran and the pages it opened, streaming in: each query is a row with a `search` 14 icon and the query text, results nest under it as favicon plus title rows that land with `--pt-ease-pop`. Collapses to "Searched 3 queries, read 8 pages" when done. Inspiration: boardui (concept): Web Search.

A page the agent did not read is listed with its reason and never counted as read. A dead link opens a saved copy or nothing.

#### 10.3.15 Code block (v0.1)

`rounded-md` (14px), `bg-muted`, 13px Geist Mono, line height 20. Header: language or filename in `text-caption`, copy button 28px ghost on the right; copy swaps to a check for 1.6s with a 160ms cross-fade. Long lines scroll inside the block, never the page.

#### 10.3.16 Context meter (v0.2)

Port of bencho:context-meter. A 20px card: title, rolling figure (`text-figure`, "175.6K" with "of 200K" in `text-ui` muted), one stacked bar (40px, 3px gaps, `rounded-xs` outer ends and square inner edges, room left in `track`) or a dot field (11px dots, 3px gaps), kind chips with 8px swatches, Compact action pill. Hover a kind: it holds, the rest go to `opacity: 0.22`. Compact squeezes with `--pt-ease-squeeze` over 760ms while widths fold with `--pt-ease-fold` over 820ms. A compact variant is the 16px ring used in the Composer Panel.

#### 10.3.17 Agent Progress and Task List (v0.2)

**Agent Progress:** a live step list for a running agent. Each step is a 32px row: status glyph (16px: empty `rule` circle, spinner, `--pt-ok` check, `--destructive` x), label in `text-ui`, elapsed time in `text-caption` mono at the right. The active row's label shimmers. Done rows settle to `--muted-foreground`, no strikethrough. A header shows "Step 3 of 7" with a 4px progress bar. Inspiration: boardui (concept): Agent Progress, bencho:checklist, bencho:step-player.

**Task List:** the agent's plan as a checklist the user can edit before it runs: reorder by drag (bencho:todo-tower), toggle, inline rename. Inspiration: boardui (concept): Task List.

Blocked, skipped and added steps say why. A skipped step counts as settled, not done.

#### 10.3.18 Questionnaire (v0.2)

When the agent needs input it asks inline, one question at a time, instead of a wall of text. A 20px card: question in `text-title`, options as 40px rows (`rounded-sm`, wash on hover, ink ring when chosen, keys `1` to `9` shown as Kbd), an "Other" row that becomes a text field, then Skip (ghost) and Continue (primary) pills. Progress dots (bencho:step-player) when there are several questions. Inspiration: boardui (concept): Questionnaire.

Several answers use check boxes. A default is named before Skip uses it.

#### 10.3.19 Agent Limits (v0.2)

Usage card: plan name, meters for messages and tokens (8px bars with thresholds), reset countdown in tabular numerals, an Upgrade pill. Inline variant for the thread when a limit is hit, styled as the error card. Inspiration: boardui (concept): Agent Limits.

#### 10.3.20 Voice input (v0.2)

Port of bencho:voice-note. Idle: 56px pill "Hold to record" with `mic` 16. Hold: widens over 420ms, a 9px blinking `--destructive` dot, tabular timer, live waveform of 3px `rounded-dot` bars that grow in with `--pt-ease-pop`. Slide left to cancel: bars drain (`scale: 1 0`). Release: transcribes into the composer or sends as a playable clip with a scrubbable waveform.

Blocked or missing microphones replace the pill with the fix and Try again.

#### 10.3.21 Toasts (v0.1)

Port of bencho:toast-stack. 20px slab, 16px status icon in solid status color, title `text-label`, body `text-ui` muted, 28px wash action pill, 28px ghost close. Stacked: back toasts at `wash` with content hidden, peeking above the front one; hover fans them into a list with `snappy`. Built on sonner's custom toast API rather than our own positioning.

Repeated undos merge into one toast. Its time bar stops whenever its timer does.

#### 10.3.22 Generation card (v0.2)

Port of bencho:generate. Image generation placeholder: 20px card, centered 42px wash Generate pill; during a run the pill shrinks out (`scale: 0.9`, 220ms), the image resolves coarse to fine, a glass percent pill sits bottom-left with tabular numerals. Inspiration also: boardui (concept): AI Image Generation countdown and reveal.

A held image is never drawn, not even blurred. The card says what would pass.

#### 10.3.23 Empty state (v0.1)

Greeting in `text-display` (32px on mobile) with the display family, one line of `--muted-foreground`, the composer, 3 or 4 suggestion chips. No illustrations.

#### 10.3.24 Errors (v0.1)

Inline under the failed turn: a 20px card with `circle-x` 16 in `--destructive`, a one-line reason in `text-ui`, Retry as a 28px wash pill. Rate limits show a countdown in tabular numerals. Never a red-filled card.

#### 10.3.25 Presence and multi-agent (Later)

24px avatars overlapping by 6px with a 2px `--card` ring; the current user's marker is `--pt-pick`. A speaking agent gets a small sound wave over its avatar (bencho:huddle). In multi-agent threads each agent's turns carry its name in `text-caption` and a 20px avatar; handoffs render as a one-line system row ("Researcher handed off to Writer").

#### 10.3.26 Agent Creator (Later)

A form for defining an agent: name, avatar, instructions (Textarea), model picker, tools as toggle chips, knowledge as attachment tiles. Live preview of the agent's empty state on the right from `lg`. Inspiration: boardui (concept): Agent Creator.

#### 10.3.27 Run control (v0.2)

The parts that keep a person in charge while an agent works: Message Queue, Connection Status, Checkpoint Timeline, Background Run, Budget Gate and Run Receipt. All of them are built from Run Card, so they read as one family.

- **Card:** 20px radius, ring tier, 8px padding. The head holds a 16px status icon, a `text-label` title and one `text-ui` line of detail.
- **Rows:** 44px minimum. Status sits on the left, the action on the right. At narrow widths the actions of the head move below its text.
- **Status:** always a Status Icon, so every state has its own shape and color is never the only sign.
- **Permanent effects:** say what cannot be undone before the action, with a `lock` icon. Name the effect on the button, as in "Raise to $8.00" and "Undo all 3".
- **Asking twice:** an action that loses work asks in the footer, in the place where it was pressed. Focus moves to the safe answer, and Escape goes back.
- **Progress:** count steps and give a range for time. Never show a percentage that nobody measured.
- **Live regions:** announce a change of state once. Never announce a countdown.

With a Message Queue above it, the Composer takes `queueing`: text sends while a reply streams, and the circle stops the run only when the field is empty.

#### 10.3.28 Trust (v0.2)

The parts that let a person check an agent before they believe it: Action Preview, Untrusted Content, Claim Check, Refusal Notice, Human Handoff and Memory Manager. They share Run Card with the run control family.

- **An approval covers what is on screen.** Any edit, or a target that changed, voids the preview and asks for a new one. The approval carries the id of the preview, so a server can refuse an old one.
- **Name the source.** Show who sent the words, who set the limit or which page a claim came from. An address wraps and never truncates, because its end is what tells a real sender from a fake one.
- **Quote, then explain.** Show the exact text first and one plain sentence about it second.
- **Verdicts differ by shape.** Each has its own icon and its own underline, so none depends on color.
- **A refusal offers a way on:** what works instead, and a way to object that is answered on the same card.

A proposed memory waits for a yes. Memory text edits in place.

#### 10.3.29 Tools and their windows (v0.2)

Computer Use, MCP Servers, Elicitation Form, Web Preview and Code Runner, with App Frame in Generative UI.

- **The person can always step in.** Take over, Stop and Reload stay in the same place in every state.
- **Private steps are never drawn.** While a person types a password, the frames show that something is hidden and the agent receives nothing.
- **Content that an agent or a server wrote runs in a sandbox** without our origin. A right the frame needs is asked for by name, and what the policy blocked is listed.
- **A server that asks for a secret is refused.** Links show their full host and open only over https.
- **Old output says so.** When the code or the build has changed since, the last result stays, dimmed and labelled.
- **A tool that changed after it was approved is paused** until someone looks at it again. The interface shows the rule; the server has to enforce it.

#### 10.3.30 Around the composer (v0.2)

Composer Menu, Paste Chip, Selection Toolbar, Ghost Text, Parameter Panel and Redaction Review. Each wraps the Composer or sits in one of its slots.

- **The field stays a real textarea.** Marks and ghost text are drawn on a hidden copy laid exactly over it, so spelling, undo and input methods keep working. Every change goes through the browser's own undo history.
- **A reference acts as one character:** the caret steps over it and one Backspace removes it.
- **A menu never covers the draft.** It lines up with the trigger and sits above the whole field.
- **Nothing is taken away in silence.** A long paste becomes a chip and undo puts the text back. A paste over the limit holds the send and says by how much.
- **Private details are checked in the browser before sending.** The list shows enough to recognize each one and never enough to use it. A policy block can only be replaced.
- **A control that is off says why,** in its own row.

#### 10.3.31 Long threads (v0.2)

Thread Map, Find in Thread, Response Compare, Live Transcript, Read Aloud and JSON Viewer.

- **They read the Thread, they do not own it.** Each finds messages by `data-message-id`, so any host layout works, and asks for a message that is not mounted yet.
- **Marks on the words** use the CSS highlight API, so the message markup is never touched. The current match is ink on paper, other matches use `--pt-pick`, and disagreement uses `--pt-warn`.
- **Only final words are spoken.** Guesses, counters and streaming text stay out of live regions, and a count is announced once it holds still.
- **What was not said is shown as not said:** struck words were never heard, skipped code says it is not read aloud.
- **A masked value is masked everywhere:** in rows, previews, search, copies and error excerpts.

#### 10.3.32 What an agent hands back (v0.2)

Artifact Panel, Diff Review, Research Report, Test Results and Agent Schedule.

- **The verdict comes first,** in one sentence, and says what is new because of this change and what was already so.
- **Nothing a person wrote is lost.** Comments survive folding, a failed apply keeps every choice, and both sides of a conflict stay in the history.
- **A shortcut never settles a conflict.** "Keep the rest" stops at the ones that need a person.
- **The line being read stays still** while text above it grows.
- **Hidden characters are spelled out** in every diff, because they can make code read one way and run another.
- **Schedules read as a sentence,** and show the next runs and the cost before they are saved.

### 10.4 Generative UI

Answer cards an assistant renders inside its message from a tool result. All share one frame so a thread of mixed answers looks like one product.

- **Frame:** 20px slab, ring tier, padding 16, max width the thread column. Header row: 20px icon or logo, title `text-title`, a `text-caption` source line. Body is the answer. Footer: up to four 28px action pills (wash), the first may be primary.
- **States:** `loading` uses Skeleton in the exact shape of the final card (no layout shift), `ready`, `error` (the error card), `stale` (`text-caption` "Updated 2h ago").
- **Data color** follows section 2.5; up and down values use `--pt-ok` and `--destructive` with a triangle glyph, never color alone.
- **Contract:** each card exports a zod schema for its props so it can be bound directly to a tool's output.

| Card | Contents | Inspiration | Release |
|---|---|---|---|
| Weather | Current temperature as `text-figure`, condition, high and low, a 7-day row, an hourly line chart. Optional sky backdrop (rain, snow) that respects reduced motion. | boardui (concept): Weather | v0.2 |
| Stocks | Ticker, name, price as `text-figure`, change pill, a sparkline, key stats grid (open, high, low, volume, market cap, P/E) in `text-caption` labels over `text-ui` values. Compare and watchlist variants. | boardui (concept): Stocks | v0.2 |
| Places | Map thumbnail that opens into a full map, rating, address, action pills (Route, Call, Web, Share), hours, price band, review quotes. | boardui (concept): Places Map | Later |
| Link preview | Favicon, title, description, image; the citation popover's big sibling. | Poteto | v0.2 |
| Table answer | Sortable table with sticky header, `text-ui` rows at 36px, numeric columns right-aligned with tabular numerals, CSV copy. | boardui:application/data-table | v0.2 |
| Chart answer | Bar, line, area and donut, palette from 2.5, mono toggle, hover dims siblings to 0.22. | bencho:budget-donut, bencho:stacked-bars | Later |
| Calendar event | Date block, title, time range, attendees stack, Add to calendar pill. | Poteto | Later |
| Extraction review | The page beside the fields read from it. Picking a field moves the page to its words. Doubt comes with a written reason, and corrections go back as test cases. | Poteto | v0.2 |
| Email draft | Recipients, subject and text to edit, one press rewrites that keep the sentences the person wrote, and checks before Send. Send names who gets it. | Poteto | v0.2 |
| Checkout | Items, charges and one exact total. A yes covers one total, currency and seller. Lines that do not add up block payment. The payment field belongs to the provider. | Poteto | v0.2 |
| Diagram | A flow laid out from nodes and links, loops included, with the same steps as a numbered list and a Mermaid copy. | Poteto | v0.2 |
| Scenario | A forecast with a likely range against a baseline, and sliders for its inputs. Every input says whether it is known or a guess. | Poteto | v0.2 |
| App frame | An app from a tool server in a sandbox of its own, with the rights it asked for. Rules in 10.3.29. | Poteto | v0.2 |

### 10.5 Templates

Templates are finished screens, the blocks of the shadcn world. Each one is a single catalog entry, runs from a local script with no API key, lays itself out by its own width, and fills whatever height it is given (the docs frame, a phone column, or the full-screen preview at `/preview/<slug>/<slug>-1`). They are grouped by `category`, in the order of `TIER_CATEGORIES.template` in `src/catalog/types.ts`.

| Category | Template | Composition | Inspiration | Release |
|---|---|---|---|---|
| Chat apps | Chat Starter | Thread, Composer, Model picker, Empty state, Suggestions, Toasts. | boardui:application/agent-chat | v0.1 |
| Chat apps | Sidebar Chat | Thread List block beside the thread; the list folds into a sheet at narrow widths. | assistant-ui (concept): Thread list sidebar | v0.2 |
| Chat apps | Canvas Chat | Message rail beside a versioned document or code canvas that streams with a caret. | assistant-ui (concept): Canvas | v0.2 |
| Chat apps | Research Chat | Focus modes, live research steps, source cards, cited answer, related questions. | Poteto | v0.2 |
| Chat apps | Generative Chat | Chat Starter plus the Generative UI cards bound to sample tools. | boardui (concept): Weather Chat, Stocks Chat | v0.2 |
| Chat apps | Image Studio | Prompt composer, generation cards in a grid, history rail, detail dialog. | boardui (concept): AI Image Generation | v0.2 |
| Chat apps | Voice Assistant | Voice orb with listening, thinking and speaking states, live transcript, text mode. | Poteto | v0.2 |
| Chat apps | Meeting Notes | Consent first, then a live transcript, then notes that each open the moment they rest on. A note nobody said is marked. | Poteto | v0.2 |
| Agents | Agent Workspace | Chat history, thread, a right panel for artifacts and tool output, Composer Panel. | boardui (concept): AI Chat | v0.1 |
| Agents | Multi-agent Chat | Agent roster, handoff rows, per-agent progress. | boardui (concept): Multi-agent Chat | v0.2 |
| Agents | Coding Agent | Task list, tool calls, terminal, tool approval, a diff and files panel. | Poteto | v0.2 |
| Agents | Agent Builder | Agent form (instructions, model, tools, knowledge) beside a live preview chat. | Poteto | v0.2 |
| Agents | Support Handoff | Queue, chat and brief for the person who takes over. Reason, what was tried and what was promised come first; a draft is never sent for them. | Poteto | v0.2 |
| Embedded assistants | Assistant Modal | Launcher bubble that opens a floating support chat over a host app. | assistant-ui (concept): Assistant modal | v0.2 |
| Embedded assistants | Copilot Sidebar | Resizable assistant pane that reads the host selection and applies changes. | assistant-ui (concept): Assistant sidebar | v0.2 |
| Embedded assistants | Ask AI Palette | Command palette whose top row asks AI and answers inline. | Poteto | v0.2 |
| Threads and setup | Thread List | Chat history sidebar block: search, pinned, date groups, rename, delete with undo, icon rail. | assistant-ui (concept): Thread list | v0.2 |
| Threads and setup | Shared Conversation | Read-only transcript with a way to continue it yourself. | assistant-ui (concept): Shared conversation | v0.2 |
| Threads and setup | Chat Settings | Personalization, model, memory, connectors and data controls with a save bar. | assistant-ui (concept): Settings panel | v0.2 |
| Threads and setup | Onboarding | First-run steps that end in a working composer. | assistant-ui (concept): Onboarding | v0.2 |
| Account and workspace | Connectors | Apps the assistant may use, with reading and changing apart. A control moves once the server agrees. | Poteto | v0.2 |
| Account and workspace | Notifications Center | Agent runs, approvals, mentions and billing alerts in one inbox. | Poteto | v0.2 |
| Account and workspace | Plans and Billing | Plan, usage, upgrades, card and invoices on one billing page. | Poteto | v0.2 |
| Account and workspace | Projects | Group chats, files and instructions into project workspaces. | Poteto | v0.2 |
| Account and workspace | Prompt Library | Saved prompts with fill-in fields, a live preview and one-click use. | Poteto | v0.2 |
| Account and workspace | Sign In | Sign in and sign up with SSO, magic links and a code check. | Poteto | v0.2 |
| Account and workspace | Team Members | Invite people, set roles and manage seats for a workspace. | Poteto | v0.2 |
| Builders | Workflow Canvas | Graph editor and live run on the same steps, with a list form for phones and screen readers. | Poteto | v0.2 |
| Builders | Ask Dashboard | Questions become charts with their query and assumptions in view. Pinned answers keep the last good numbers. | Poteto | v0.2 |
| Builders | Model Playground | Tune a prompt and its parameters, then compare models side by side. | Poteto | v0.2 |
| Builders | Prompt Versions | Track every prompt change, catch regressions and promote safely. | Poteto | v0.2 |
| Site pages | Landing Page | The Sections tier composed from one content object: header, hero with the product at work, proof, pricing, questions, footer. | Poteto | v0.2 |
| Site pages | Status Page | The worst incident as the headline, what to do now, updates, every service by region, 90 days, what was learned. Weaker answers count as trouble. | Poteto | v0.2 |
| Site pages | API Reference | Endpoint list, fields, and a console that sends the request and shows each event as it arrives. | Poteto | v0.2 |
| Site pages | Error Pages | Not found, broken, private, offline, deleted, maintenance. Each repeats what the person tried and offers the next step. | Poteto | v0.2 |

---

### 10.6 Dashboards

Dashboards are for watching agents, models and spend. Shells and Pages are full screens; every other block is data-driven through props, renders on `DashboardPanel` (a `bg-card` slab for the `bg-stage` canvas), lays out by its own width, and formats numbers and dates with an explicit `en-US` locale and UTC. Ideas from affectui.com and ui.watermelon.sh, no code or copy.

| Category | Items |
|---|---|
| Shells | Dashboard Shell (flat, inset, icon rail), Dashboard Sidebar, Dashboard Panel |
| Metrics | Stat Card, Metric Tabs, Usage Meter, Compact Breakdown, Change Summary, Metering Chart |
| Charts | Trend Chart, Breakdown Chart, Model Usage, Token Budget, Latency Range, Activity Heatmap, Cost Waterfall, Uptime Tracker, Token Flow, Quality Cost Map, Agent Funnel, Cohort Retention, Volume Rate Chart |
| Tables and lists | Data Table, Data Grid, Filter Bar, Task Board |
| Activity | Activity Feed, Agent Lanes, Away Summary, Running Now, Setup Checklist |
| Agent ops | Agent Inbox, Trace Waterfall, Agent Tree, Review Queue, Session Replay, Run Compare, Session Wall, Schedules, Alert Rules, Experiment Results, Annotation Queue |
| Pages | Usage Dashboard, Agent Runs, Evals, Knowledge Base, Mission Control, Model Analytics |

- **States:** every block passes `state` to `DashboardPanel`: loading, empty or failed. The panel keeps the height its content takes, says what happened, and Retry keeps the focus.
- **Unfinished periods** are hatched and stay out of every comparison and average.
- **Small samples** are marked, and never win a comparison.
- **One value axis per plot.** Two measures get two plots with a shared time axis.
- **A run that did not finish never wins a comparison.**
- **Live tiles keep their places.** New requests wait behind a button that says how many there are.
- **Every chart has a table** or an equal list, reachable from the panel's title row.

Base additions for dashboards: Date Range Picker, Tree View. AI additions: Inline Diff, Permission Request, Autonomy Dial, Model Router, Agent Roster, Code Diff, Voice Orb.

### 10.7 Sections

Marketing sections for the site around an AI product. Full width, natural height, laid out by their own width, with content through props and working defaults.

| Category | Items |
|---|---|
| Header | Site Header |
| Hero | Hero Section |
| Features | Feature Showcase, Feature Grid, Bento Section, How It Works, Integration Diagram |
| Developers | Quickstart |
| Proof | Benchmark |
| Pricing | Pricing Section, Pricing Table |
| Social proof | Logo Cloud, Stats, Testimonials |
| FAQ | FAQ Section |
| CTA and footer | CTA Section, Contact, Site Footer |
| Content | Blog |
| Changelog | Changelog |

- **Show the product, not a picture of it.** Tiles and scenes run real Poteto components.
- **A scene plays once in view,** has a pause button when it lasts longer than 5 seconds, and rests on its finished frame. With reduced motion it starts there.
- **Autoplay stops at an approval.** The reader presses it, as they would in the product.
- **A figure has a source,** a date and its settings. A missing result is shown as missing.

---

## 11. Documentation site

The docs follow BoardUI's structure (captures in [`reference/boardui-index.jpg`](reference/boardui-index.jpg) and [`reference/boardui-detail.jpg`](reference/boardui-detail.jpg)), drawn in Poteto's own visual language. The docs are the first consumer of the library: every surface on the site is built from Poteto components.

### 11.1 Information architecture

The site has two ways in that share one structure: a **top bar** with a mega menu for quick access to every tier, and a **sidebar** tree for moving between pages. Both are built from the same data (`navGroups()` and `sidebarGroups()` in `src/components/docs/nav.ts`, which read the catalog, `TIER_ORDER`, `TIER_LABELS` and `TIER_CATEGORIES`), so a new catalog item or category appears everywhere without a code change.

Every docs address is also a row of `PAGES` in `src/components/docs/pages.ts`, with its title, its one-line description, its search title and summary, and the pages above it. The sitemap, `/llms.txt`, the Markdown versions, page metadata, social images and structured data all read that table, so a page cannot be in one and missing from another.

The sidebar shows one of two lists:

- **Guides and the component directory:** Getting started (the guides in `src/components/docs/guides.ts`, in order: Introduction, Installation, MCP server, Streaming chat, Theming), then Library (All components and the seven tiers).
- **Inside a tier:** a switcher for the section, an Overview link to the index page of the tier, then its items. Category headings appear when the tier is grouped and has at least two items per category.

A tier is grouped when it declares `TIER_CATEGORIES`, or when it has more than 12 items (categories then sort alphabetically). The tiers run in `TIER_ORDER`: AI Elements, Generative UI, Base, Templates, Dashboards, Sections, Foundations. AI Elements come first because they are why someone comes to Poteto.

Index routes, one per tier:

| Route | Tier |
|---|---|
| `/components` | Every tier on one page |
| `/components/ai` | AI Elements |
| `/components/generative` | Generative UI |
| `/components/base` | Base |
| `/dashboards` | Dashboards |
| `/templates` | Templates |
| `/sections` | Sections |

Foundations have no page of their own; their Overview opens `/components#foundation`. Every index takes a `#category` hash (the category slugified, `#chat-apps`) that opens it already filtered.

### 11.2 Shell

- **Top bar** (`SiteHeader`, shared by the docs and the landing page): 56px tall and sticky. Clear at rest, and over a `[data-hero]` scene until it has passed; then it takes the Glass recipe, tinted with the page, and a hairline. From `lg` it shows the mega menu (below). On the right: search (a 128px pill with a `/` hint from `xl`, an icon otherwise), the theme toggle and GitHub as 36px ghost buttons, and Get started from `xl`. The theme button names its action. It reveals the next theme as a circle expanding from the click point (View Transitions API with `clip-path`), falling back to an instant switch with reduced motion or without the API. A skip link is the first Tab stop.
- **Mega menu:** a Navigation Menu with Components, Templates, Dashboards, Sections, a direct Icons link and Docs. A trigger reads as current (ink instead of `ink-64`) on its tiers' index pages and item pages. Every panel is 720px wide and starts at the first trigger, so moving along the bar swaps only what is inside. Panels never mount live demos: their pictures are stills from `menu-art/`, made by `capture.mjs`.
  - *Components*: one column per tier (AI Elements, Generative UI, Base) with one picture, eight names and View all, and a full-width row to `/components` at the foot.
  - *Templates, Dashboards, Sections*: the tier title, blurb and categories (each opening the index at `#category`) beside four still pictures in a `wash-faint` well.
  - *Docs*: the guides with their descriptions, and the foundations in a `wash-faint` well.
  - Keyboard: Tab reaches the triggers; Enter, Space or ArrowDown opens a panel; ArrowLeft and ArrowRight move between triggers; Tab walks the panel; Escape closes it and returns focus to its trigger.
- **Sidebar** uses a 272px column with a fixed logo and a scrollable list. Guide pages and the component directory show Getting started and Library. A library page shows its own section with a switcher at the top, then Overview and its categories, which fold. The category of the current page starts open, or the first one on an overview.
  - Rows use `text-label`, with a light signal wash and medium weight for the current page. Opening a page reveals its link within the sidebar without scrolling the document.
  - ArrowUp and ArrowDown walk the visible rows. Home and End jump to the first and last. Pressing `/` outside a text field opens global search, as do Command+K and Control+K.
- **Search:** before typing it shows the guides and the most wanted items. While typing it shows up to eight matches per section, with the best section first.
- **Main column:** max width 1100px, 32px top padding.
- **On this page:** right rail from `xl`, 200px, `text-ui` items at `--muted-foreground`, the section in view in ink at weight 500.
- **Mobile:** the top bar shows the menu button, the logo, Icons, search and theme, with GitHub from 430px. Targets are at least 44px on touch screens. The menu sheet holds GitHub too, and its sections open in place. The right rail is hidden; preview frames go edge to edge with 16px padding.

### 11.3 Index pages

Every index (`/components` and the tier routes in 11.1) is a shadcn-blocks style gallery.

- **Header:** on tier pages under Components, a `Components >` breadcrumb. H1 in the display family at 32px, then one `text-prose` muted paragraph: the tier blurb and a generated summary ("22 items in 6 categories, 20 new in v0.2.").
- **Filter:** a segmented control (the Tabs list) of All plus one chip per category (per tier on `/components`), each with its count. It sticks under the top bar on a blurred page fill and scrolls sideways on narrow screens. The choice lives in the URL hash, so menu and sidebar links can open it pre-filtered; the prerender shows All and the hash applies after hydration. Shown sections fade in over 260ms (none with reduced motion).
- **Sections:** heading in `text-heading` with the count beside it; on `/components` also the tier blurb, category subheads in `text-label` at `ink-64`, and a Browse all link to the tier's own page.
- **Showcase cards:** laid out by the gallery's own width with container queries: 3 columns from `@4xl`, 2 from `@xl`, 1 below, 16px gap. Card: `rounded-xl`, ring tier, the whole card one link (an `::after` overlay on the title, so the preview never sits inside the anchor). Top is the preview well: for components a 260px well (`--pt-stage`, or the card slab for Base) with the first demo live, scaled to fit and fading out at the bottom when tall. Full screens and page sections get a **scaled screen** instead: the demo laid out at 1280 by 800 and scaled to the card at 16:10, in a stage bezel; a run made only of these goes 2 columns from `@2xl`. Below the well, padding 20: title `text-title` with the New badge, description `text-ui` muted clamped to two lines.
- **Lazy previews:** a component thumbnail mounts when its well is fully on screen; a scaled screen mounts within 200px of the viewport and unmounts again once it leaves, behind a fixed aspect ratio so nothing jumps.
- Hover on a card: the preview well steps one rung up the wash ladder. No lift.
- A tier with no items yet shows a stage-colored empty state with a link to All components.

### 11.4 Component page anatomy

In this order:

1. **Header:** a breadcrumb of the tier and category (each a link into the tier index, the category at its `#category` filter), the H1 (component name) and a lead paragraph of two or three sentences: what it is, where it sits in a chat UI, what the variants are. At the right, full screens and page sections have an **Open preview** button that opens `/preview/<slug>/<slug>-1` in a new tab. Every component page and guide has **Copy page** beside it.
2. **Copy page** (`src/components/docs/copy-page.tsx`): a split button. The main part copies the Markdown version of the page (11.6), swaps its icon for a check and announces the result through a `status` region, including a failure. The menu has View as Markdown, Open in Claude and Open in ChatGPT. The last two open a new chat with a one-sentence prompt that holds the `.md` address. On a narrow screen the actions wrap under the title.
3. **First example:** a frame with `rounded-xl` and the ring tier. Its bar has a segmented control (`Preview`, `Code`) on the left. On the right are the phone width and restart actions, or line wrap and copy when the code shows, and a link that opens the preview in a new tab. The well is `--pt-stage`, or the card slab for Base, at least 340px high and 560px for full screens. Components are shown in context: Agent Thinking sits above a real composer under a real user message, never floating alone.
4. **Installation:** package manager tabs (`bun` first, then `pnpm`, `npm`, `yarn`) over a single command, `bunx --bun shadcn@latest add @poteto/<name>`, with a link to the one-time setup. The choice of manager carries across pages. **Manual installation** is a disclosure under it with the items to add first, the npm packages and the files to copy.
5. **Usage:** the import, generated from the exports of the files the item installs.
6. **Examples:** one section per remaining demo, with an H3, one line that says what it shows, and the same frame as the first example.
7. **API reference:** a table with Prop, Type, Default, Description. Types in mono, defaults in mono chips. In a narrow column it becomes a list.
8. **Accessibility:** generated from the component source, never written by hand: the Base UI primitives it is built on, the `role` values and `aria-*` attributes it sets, and the keys its handlers test. Skipped when the source sets none. It claims nothing the code does not say.
9. **Motion:** generated from the source: the curve tokens, durations, springs and keyframe utilities used, and how reduced motion is handled (`motion-reduce` variants, a `prefers-reduced-motion` query, `useReducedMotion`), or that the source has no reduced motion branch. Skipped for components that do not move.
10. **Related:** two showcase cards, Previous and Next, for the catalog items either side in sidebar order.

Foundations have no Installation or Usage, because the theme installs them. An address with no component behind it answers 404 with the not-found page: the route sets `ensureStatic = "navigation"`, so the server knows the status before it sends anything.

### 11.5 Writing voice

Plain, concrete, visual. Describe what the reader will see: "A 3 by 3 dot grid crossed by a diagonal wave" beats "an engaging loading experience". Sentences in present tense, second person for instructions. No marketing adjectives, no exclamation marks. Every page passes the copy rules in section 13.

### 11.6 For agents

- **Markdown for every page.** Each guide, index and component page answers as `text/markdown` at `<its path>.md`, and at its own address when the request accepts `text/markdown`. `next.config.ts` rewrites both to `src/app/md`. A `Link` header names the HTML page as the canonical one.
- **One source for both versions.** Component pages take their HTML and their Markdown from `loadItem` (`src/components/docs/item-source.ts`) and the catalog. A guide is a TSX page, and that page is the only copy of its text: `guide-markdown.tsx` walks the elements the page returns and writes them as Markdown. A guide that uses a client component with no Markdown form fails the build, so text cannot go missing unnoticed.
- **`/llms.txt`** follows [llmstxt.org](https://llmstxt.org): title, summary, a start for coding agents with the same setup command as the installation guide, then every page by tier with one line and its `.md` address.
- **`/llms-full.txt`** holds every page without its example code. The examples are most of the text, so the pages with their examples are split into one file per tier, `/llms-full/<tier>.txt`.
- **MCP server** at `/mcp`, documented in `/docs/mcp`. It reads the same Markdown.
- **Registry** at `/r/registry.json` and `/r/<name>.json`, for the shadcn CLI and the shadcn MCP server.
- **Agent skill** in `skills/poteto-ui/SKILL.md`, also served at `/skill.md`. It says how to pick, install and compose components, and points to `/llms.txt` and the guides for everything that is written down there.

For search engines, `pageMetadata` gives every page its own title, description, canonical address and social image (`/og/<path>`, drawn by one route). Structured data is limited to what the site can stand behind: `WebSite` and `SoftwareSourceCode` on the landing page, `BreadcrumbList` on every docs page and `TechArticle` on guides and component pages. It names no authors, ratings or dates. The sitemap has no `lastModified`, because hosts build from a shallow clone where every file carries the date of the deploy.

### 11.7 Docs stack

Next.js App Router in the same repo, with cached, prerendered pages. There is no MDX and no docs framework:

- **Guides** are TSX pages under `src/app/(docs)/docs/`, written with the parts in `src/components/docs/docs-page.tsx`.
- **Component pages** are one route that renders `src/catalog/<name>/meta.json`, the demo files and the component source.
- **Page tree and search index** come from the catalog and the list of guides, in `nav.ts` and `pages.ts`. Search runs in the browser with `cmdk`.
- **Table of contents** is a list each page passes to `DocsArticle`.
- **Code** is highlighted on the server with Shiki.

Every visible part is built from Poteto components. Live previews import the registry source directly, so the docs cannot drift from what the CLI installs. Deployed on Vercel.

---

## 12. Engineering conventions

- **Distribution:** a shadcn registry (`registry.json`), installable with `bunx shadcn@latest add https://<host>/r/<name>.json`. Each item declares its files, npm dependencies and the `cssVars` it reads.
- **Stack:** Next.js App Router with bun, React 19, Tailwind CSS v4 (`@theme inline` maps the tokens above to utilities), Base UI primitives under Base, `motion` (`motion/react`) for springs and layout animation, lucide-react for icons, `class-variance-authority` for variants, `cn()` from shadcn utils.
- **One component, one folder:** `registry/poteto/<name>/` holding the component, an optional stylesheet for keyframes that Tailwind cannot express, and a README with props. Keep files atomic.
- **Styling:** Tailwind utilities first; a co-located CSS file only for keyframes, `color-mix` recipes and pseudo-element hit areas. All motion values reference the `--pt-ease-*` and `--pt-dur-*` tokens.
- **Props:** every visual knob is optional with this file's default: `radius`, `stroke`, `fill: "light" | "dark"`, `mono`, `sound`, `overshoot`.
- **State:** expose state through `data-*` attributes on the root so consumers can style from outside.
- **Headless-friendly:** components accept the message and part shapes of the Vercel AI SDK (`UIMessage` parts: text, reasoning, tool, file, source) but do not depend on it at runtime.
- **Attribution:** when porting a bencho block, keep the MIT notice from `reference/bencho/LICENSE` in `THIRD_PARTY.md` and name the source block in the component README. The Bencho name, mark and photographs are not covered by that license; never ship them.

### 12.1 Token sheet

```css
:root {
  --background: #ffffff;
  --foreground: #17181a;
  --card: #ffffff;
  --card-foreground: #17181a;
  --popover: #ffffff;
  --popover-foreground: #17181a;
  --primary: #17181a;
  --primary-foreground: #ffffff;
  --secondary: color-mix(in srgb, var(--foreground) 6%, var(--card));
  --secondary-foreground: #17181a;
  --muted: color-mix(in srgb, var(--foreground) 6%, var(--card));
  --muted-foreground: #6f6e68;
  --accent: color-mix(in srgb, var(--foreground) 10%, var(--card));
  --accent-foreground: #17181a;
  --destructive: #e5484d;
  --border: rgba(23, 24, 26, 0.08);
  --input: rgba(23, 24, 26, 0.08);
  --ring: rgba(23, 24, 26, 0.45);
  --chart-1: #3d7bff;
  --chart-2: #d77bf2;
  --chart-3: #ff7a1a;
  --chart-4: #ffbe1a;
  --chart-5: #34c759;
  --radius: 1.25rem;

  --pt-stage: #f1f1f0;
  --pt-surface: #f7f7f6;
  --pt-ink-2: #3c3b37;
  --pt-ink-3: #5c5b56;
  --pt-ink-5: #85847e;
  --pt-signal: #2231dd;
  --pt-pick: #0d99ff;
  --pt-ok: #1f9d55;
  --pt-warn: #e09a12;
  --pt-ember: #b8431c;
  --pt-shadow-rgb: 23, 24, 26;

  --pt-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --pt-ease-pop: cubic-bezier(0.24, 1.34, 0.38, 1);
  --pt-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --pt-ease-fold: cubic-bezier(0.65, 0, 0.2, 1);
  --pt-ease-squeeze: cubic-bezier(0.33, 0, 0.2, 1);
  --pt-ease-drain: cubic-bezier(0.55, 0, 0.75, 0.4);
  --pt-dur-instant: 160ms;
  --pt-dur-quick: 220ms;
  --pt-dur-base: 260ms;
  --pt-dur-settle: 420ms;
  --pt-dur-gesture: 760ms;
  --pt-dur-fold: 820ms;
}

.dark {
  --background: #000000;
  --foreground: #ffffff;
  --card: #1a1a1a;
  --card-foreground: #ffffff;
  --popover: #262626;
  --popover-foreground: #ffffff;
  --primary: #ffffff;
  --primary-foreground: #000000;
  --secondary: color-mix(in srgb, var(--foreground) 8%, var(--card));
  --secondary-foreground: #ffffff;
  --muted: color-mix(in srgb, var(--foreground) 8%, var(--card));
  --muted-foreground: #8c8c8c;
  --accent: color-mix(in srgb, var(--foreground) 12%, var(--card));
  --accent-foreground: #ffffff;
  --border: rgba(255, 255, 255, 0.08);
  --input: rgba(255, 255, 255, 0.08);
  --ring: rgba(255, 255, 255, 0.45);

  --pt-stage: #0f0f0f;
  --pt-surface: #181818;
  --pt-ink-2: #b4b4b4;
  --pt-ink-3: #9a9a9a;
  --pt-ink-5: #6b6b6b;
  --pt-signal: #6b78ff;
  --pt-pick: #3aa9ff;
  --pt-ok: #34d17a;
  --pt-warn: #ffbe1a;
  --pt-ember: #ff7a1a;
  --pt-shadow-rgb: 0, 0, 0;
}

@theme inline {
  --color-stage: var(--pt-stage);
  --color-surface: var(--pt-surface);
  --color-wash: color-mix(in srgb, var(--foreground) 6%, var(--card));
  --color-track: color-mix(in srgb, var(--foreground) 8%, var(--card));
  --color-wash-firm: color-mix(in srgb, var(--foreground) 10%, var(--card));
  --color-wash-on: color-mix(in srgb, var(--foreground) 12%, var(--card));
  --color-rule: color-mix(in srgb, var(--foreground) 16%, var(--card));
  --color-signal: var(--pt-signal);
  --color-pick: var(--pt-pick);
  --color-ok: var(--pt-ok);
  --color-warn: var(--pt-warn);
  --radius-dot: 2px;
  --radius-xs: 6px;
  --radius-sm: 10px;
  --radius-md: 14px;
  --radius-lg: 20px;
  --radius-xl: 28px;
  --ease-out-soft: var(--pt-ease-out);
  --ease-pop: var(--pt-ease-pop);
  --ease-fold: var(--pt-ease-fold);
}
```

---

## 13. Do and don't

| Do | Don't |
|---|---|
| Separate a card from its background by tone, then a 1px spread ring | Add `shadow-lg` to a card at rest |
| Use the wash ladder for every grey | Hardcode `#e5e5e5` or Tailwind `gray-200` |
| Press with `scale: 0.96` | Lift on hover with `translateY(-2px)` and a shadow |
| Keep chrome grayscale; use hue for data, status and the user's presence | Use a brand gradient on buttons, borders or the composer |
| Morph a control in place when its role changes | Unmount Send and mount Stop |
| Fade streamed chunks in over 160ms | Typewriter one character at a time |
| Emphasize with size, ink strength, background or spacing | Use a colored left border on callouts, reasoning or quotes |
| Write metadata as separate elements or plain words | Join metadata with middle dots or bullets |
| Ship a reduced-motion branch and an sr-only twin for animated numbers | Treat accessibility as a follow-up |
| Use 500 weight for UI labels | Use 700 anywhere |

---

## 14. Review checklist

Before a component merges:

- [ ] Every color is a token or a wash-ladder mix; renders correctly in light and dark.
- [ ] Radii, heights, durations and curves come from the scales above.
- [ ] `stroke` off removes every hairline.
- [ ] Press feedback is `scale: 0.96`; no hover lift.
- [ ] `prefers-reduced-motion` branch present and tested.
- [ ] Focus ring visible on every interactive element via `:focus-visible`.
- [ ] Touch targets at least 44px (visible or via `::after`).
- [ ] Works at 320px wide; hover-only controls are visible on touch.
- [ ] Animated numbers have a screen-reader twin; streaming regions use `aria-live="polite"`.
- [ ] No em-dashes, middle-dot separators or colored left borders in copy or styles.
- [ ] If ported from bencho, attribution added to `THIRD_PARTY.md`.
