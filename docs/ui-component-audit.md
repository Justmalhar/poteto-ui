# Poteto UI component audit

22 December 2026 | Baseline `82f436c`

**64 source files reviewed in 17 batches. 61 changed.** Aspect Ratio, Direction and Separator passed review unchanged. The three parallel reviewers used GPT-6.2 Sol at medium reasoning effort. The scope was [src/components/ui](../src/components/ui), including the shared building blocks used in chat. The AI, generative, dashboard, template, section and site tiers were outside the independent audit.

## Findings that matter most

| Priority | Finding | Resolution and evidence |
|---|---|---|
| High | All six chart examples could show legends with blank plots. | Recharts measures through a zero-width inner wrapper. A percentage width cap on its child collapsed the SVG. Removed that cap and measured all six surfaces at both widths. Their widths now range from 288 to 512 px. Hovering the first legend keeps its series at full opacity and dims the others to 0.22. |
| High | Calendar arrow keys could lose focus, and hidden sidebar content could remain reachable. | Connected the calendar ref, stabilized the day component and excluded hidden sidebar content from keyboard navigation. ArrowRight moved focus from June 19 to June 20 in both browser runs. Sidebar changes received source review. |
| High | Secondary labels and destructive text missed contrast targets on tinted surfaces. | Used stronger ink for shortcuts, hints, descriptions and labels. Added `destructive-ink` for readable error text while retaining the original status color for icons. No text contrast violations were reported in the final automated scan. |
| Medium | Small containers exposed clipped actions and horizontal scrolling. | Constrained overlays and allowed footer actions to stack. Removed 4 px of overflow from the vertical carousel and 6 px from the combobox addon. The narrow dialog and alert dialog each showed two 240 px actions on separate rows. |
| Medium | Keyboard and screen reader behavior varied across controls. | Repaired pagination link semantics, retained visible labels in accessible names, exposed context usage as a percentage and kept collapsed branches out of the tree. See the open verification item below. |

## Visual review

The changes emphasize state and hierarchy. The primary button gets a signal focus band, grouped buttons share hairlines, status avatars overlap consistently, and the empty conversation example uses two offset message tiles. The progress fill uses the fold curve. Reduced motion keeps the state change visible without the full movement.

[Six restored charts](progress/21-ui-audit-charts.png) | [Dark theme component samples](progress/22-ui-audit-dark.png)

## Verification

| Check | Result |
|---|---|
| Catalog and TypeScript | `bun run check` passed. The catalog covers 200 items and 609 demos across all tiers. Regenerated the catalog and registry, including the carousel direction dependency and the new theme color. |
| Static checks | ESLint passed on all UI sources and edited demo files. `git diff --check` passed. |
| Rendering and layout | An isolated Chromium harness bundled the real demo modules and compiled the project Tailwind stylesheet. All 238 Base demos mounted at 320 and 760 px in both themes, for 952 renders. The narrow run requested reduced motion. The final scan found no empty demo roots or horizontal overflow. |
| Interactions | 32 checks passed across light at 800 px and dark with reduced motion at 360 px. Exercised checkbox, switch, calendar, OTP, slider, tabs, accordion, select, tree navigation, toast and six overlay open, Escape and focus-return paths. |
| Accessibility | axe-core ran WCAG 2 A, AA and 2.1 A, AA rules on mounted examples. Seven expanded tree rows triggered the same label warning in each configuration. No other violations were reported in the final scan. |

**Open verification item.** Axe compares expanded tree items with text that includes their descendants. Chromium exposed the parent as `src`, its child as `agents`, and a selected file as `triage.ts M`. Collapsing the parent left four top-level items. The implementation names each item from its own row to avoid reading an entire subtree. Verify expanded rows with VoiceOver or NVDA before treating this finding as closed.

The harness used an isolated client bundle and system font fallbacks. It did not exercise Next.js hydration, real touch devices, clipboard permissions or every possible popup and input state. Browser checks cover the Base demos. Shared chat primitives received source and composition review. The checks do not establish full WCAG compliance.

## Component ledger

## Controls and forms

### Button and toggle controls

| Component | Finding and change | Caveat |
|---|---|---|
| [Button](../src/components/ui/button.tsx) | Primary hover mixes the primary and card colors. The primary focus band uses the signal token. Stateful class names work while server callers receive a static string. | Reviewed sizes, loading and icon-only demos. |
| [Button Group](../src/components/ui/button-group.tsx) | Adjacent outline segments share a single hairline, horizontal corners are logical, and the default orientation is reflected in the DOM. | Explicit separators remain available for split actions. |
| [Toggle](../src/components/ui/toggle.tsx) | Coarse-pointer hit areas expand, and a pressed outline toggle keeps its keyboard focus ring. | Both variants retain their selected states. |
| [Toggle Group](../src/components/ui/toggle-group.tsx) | Preserve caller styles and stateful classes, restore a quiet hover on inactive segmented items, and keep hit areas within vertical segments. | Custom renderers retain the selected wash. |

### Choice controls

| Component | Finding and change | Caveat |
|---|---|---|
| [Checkbox](../src/components/ui/checkbox.tsx) | Keep the tick draw and keyboard focus inside plain wrapping labels, stop the edge fade under reduced motion, and add a forced-colors focus outline. | Card labels show focus around the card. |
| [Radio Group](../src/components/ui/radio-group.tsx) | Preserve focus inside plain wrapping labels, stop reduced-motion edge fades, and add forced-colors focus outlines. | Base UI owns roving focus and selection. |
| [Switch](../src/components/ui/switch.tsx) | Move the checked thumb in the logical reading direction and preserve focus inside plain labels. | Both sizes retain their widening press behavior. |
| [Slider](../src/components/ui/slider.tsx) | Use Base UI's single minimum thumb when no value is supplied. Give multi-thumb ranges stable indexes and distinct names, and raise the focused thumb above neighbors. | Explicit label callbacks take precedence. |

### Form fields

| Component | Finding and change | Caveat |
|---|---|---|
| [Field](../src/components/ui/field.tsx) | Ignore absent messages, deduplicate errors, and remove empty alerts. Long content can shrink and card labels keep a forced-colors focus outline. | Callers still link descriptions via aria-describedby. |
| [Label](../src/components/ui/label.tsx) | Restore readable line height for wrapped labels and a disabled cursor for nested controls. | Native label linkage is preserved. |
| [Input](../src/components/ui/input.tsx) | Keep keyboard focus visible while invalid or in forced colors. File button spacing follows reading direction. | Input types and mobile zoom guard retained. |
| [Textarea](../src/components/ui/textarea.tsx) | Allow shrinking in flex layouts and retain keyboard focus for invalid states and forced colors. | Existing resize behavior retained. |
| [Input Group](../src/components/ui/input-group.tsx) | Honor addon click handlers without stealing focus, focus the direct text control, and allow independently enabled addons to remain clickable. Use logical inline spacing. | Existing slots preserved. |
| [Input OTP](../src/components/ui/input-otp.tsx) | Hide decorative slots from assistive tech, reflect the input's invalid state, and skip digit entry motion under reduced motion. | The input remains the single accessible editing control. |

### Selectors

| Component | Finding and change | Caveat |
|---|---|---|
| [Select](../src/components/ui/select.tsx) | Move scrolling and the highlight onto the Base UI List so keyboard and arrow scrolling use the same element. Constrain the popup width. | Reviewed attached and detached menu demos. |
| [Native Select](../src/components/ui/native-select.tsx) | Respect native multiple-select sizing and use the native arrow in forced colors. Align padding and the single-select icon logically. | Native option behavior preserved. |
| [Combobox](../src/components/ui/combobox.tsx) | Keep the trigger available alongside Clear, omit an empty addon, constrain popup width, and respect reduced motion in the chevron and chips. | Reviewed inline, clearable, disabled and chip pickers. |

### Calendar and command controls

| Component | Finding and change | Caveat |
|---|---|---|
| [Calendar](../src/components/ui/calendar.tsx) | Attach the day ref for keyboard navigation, include the visible numeric day in US English accessible names, show focus on caption selects, and use logical range edges. | Caller labels and other locales retain their established format. |
| [Date Range Picker](../src/components/ui/date-range-picker.tsx) | Keep the switch name stable and reference the previous period as a description. Give narrow popups more room and enlarge coarse-pointer preset rows. | UTC date arithmetic and Apply workflow preserved. |
| [Command](../src/components/ui/command.tsx) | Give search an explicit focus ring, keep mobile input text zoom-safe, and respect reduced motion for row icons. | Existing cmdk scroll containment retained. |

## Navigation and overlays

### Modal overlays

| Component | Finding and change | Caveat |
|---|---|---|
| [Dialog](../src/components/ui/dialog.tsx) | Width caps and footer stacking followed the browser viewport. Use a bounded width and a footer query against the dialog’s content width, keep footer visual and tab order aligned, contain overscroll, and use logical alignment for the close button. | Existing Base UI modal and focus lifecycle remains in place. |
| [Alert Dialog](../src/components/ui/alert-dialog.tsx) | Tall confirmations could extend past short previews, and the icon and footer layout used viewport classes. Added contained height constraints and scrolling, a width-driven header and footer, and an explicit icon grid. | The action still delegates async close behavior to consumers. |
| [Sheet](../src/components/ui/sheet.tsx) | Side sheets depended on a viewport breakpoint, and hidden close controls still reserved header space. Cap the width relative to the available container, reserve space for rendered close controls, use logical close alignment, and contain overscroll. | Side names retain their physical placement API. |
| [Drawer](../src/components/ui/drawer.tsx) | Long content was clipped and reduced motion still translated panels. Allow content scrolling, remove the reduced-motion entrance and exit travel, and clamp horizontal drawers to their available width. | Existing drag and snap-point logic stays with Base UI. |

### Floating panels

| Component | Finding and change | Caveat |
|---|---|---|
| [Popover](../src/components/ui/popover.tsx) | Popovers capped available width only. Constrain height and scroll their contents so controls stay reachable near viewport edges. | Verified against catalog composition source. |
| [Tooltip](../src/components/ui/tooltip.tsx) | Long copy could exceed the available width, and logical sides had physical arrow positioning. Respect collision width, wrap long text and use logical arrows. Add the float edge and hide a tooltip whose anchor is clipped. | Keeps the existing 400ms default hover delay and instant exit. |
| [Hover Card](../src/components/ui/hover-card.tsx) | Long preview content could exceed collision height. Constrain it to available space and allow scrolling. | Hover and focus use Base UI’s preview card primitive. |
| [Toast](../src/components/ui/toast.tsx) | Swipe transforms lagged pointer movement, and reduced-motion exits moved before fading. Disable active-swipe transitions and use the stack transform for reduced-motion fades. Guard status icon lookup for arbitrary type strings. | Normal motion retains the stacked arrangement and directional exits. |

### Menus

| Component | Finding and change | Caveat |
|---|---|---|
| [Dropdown Menu](../src/components/ui/dropdown-menu.tsx) | The shared sliding highlight could become stale on layout changes. Observe menu and highlighted item size, intersect minimum width with the space available, use logical submenu positioning, and animate selected checks with a reduced-motion branch. | The shared geometry changes also apply to context menus and menubars. |
| [Context Menu](../src/components/ui/context-menu.tsx) | The trigger lacked a default keyboard focus indicator. Apply the Poteto focus shadow and start the menu on the logical end side. | Inherits the revised menu sizing and selection animation. |
| [Menubar](../src/components/ui/menubar.tsx) | A fixed single row could overflow narrow containers. Allow the toolbar to wrap and reflect Base UI disabled state. | Inherits focus movement and popup geometry from the shared primitives. |
| [Navigation Menu](../src/components/ui/navigation-menu.tsx) | Popup width could exceed the positioner cap and long contents clipped. Clamp the actual popup, make the viewport scrollable, and transition the chevron’s rotate property. | Content-specific layout still belongs to the caller. |

### Navigation controls

| Component | Finding and change | Caveat |
|---|---|---|
| [Breadcrumb](../src/components/ui/breadcrumb.tsx) | Long ancestor links forced the trail past its container. Let them truncate, reserve room for the current item, and mirror the default separator in RTL. Current text uses aria-current without a redundant disabled link role. | Visible labels may truncate at narrow widths. |
| [Pagination](../src/components/ui/pagination.tsx) | URL links received button roles, and custom labels such as Older were omitted from the accessible name. Render native links with href, keep labels consistent, prevent disabled navigation, allow wrapping, and mirror the directional icons. | Links without a URL retain their existing button interaction. |
| [Tabs](../src/components/ui/tabs.tsx) | Long horizontal lists could overflow. Made orientation styling explicit. Give them a scrollable width, add minimum shrink constraints, and use logical placement for vertical indicator and icon spacing. | Base UI still positions the animated indicator from the selected tab’s measured geometry. |
| [Sidebar](../src/components/ui/sidebar.tsx) | Mobile DOM props were applied to the sheet root, off-canvas content remained keyboard reachable, and the page shortcut could intercept editing interactions. Apply DOM props to the mobile popup, hide off-canvas content from focus while retaining rail interaction, respect canceled trigger clicks, and expose expanded state. | The sidebar retains its page-shell mobile breakpoint. |

### Disclosures and direction

| Component | Finding and change | Caveat |
|---|---|---|
| [Accordion](../src/components/ui/accordion.tsx) | Trigger alignment and chevron transitions were inconsistent in RTL and under the individual rotate property. Use logical alignment, rotate transitions, reduced-motion-aware press feedback, and a faster exit. | Panel layout remains measured by Base UI. |
| [Collapsible](../src/components/ui/collapsible.tsx) | Plain triggers received no component-level focus or press treatment. Add both and retain callback class names. Make exits quicker than entrances. | Trigger content and icons remain caller-defined. |
| [Tree View](../src/components/ui/tree-view.tsx) | Exiting branches stayed in the accessibility tree, guides were direct non-list children, and layout and key handling assumed LTR. Make exiting branches inert, name rows from their own text and badges, mirror navigation keys and spacing, and handle repeated-letter type-ahead. | Left and right arrows follow the rendered direction. |
| [Direction](../src/components/ui/direction.tsx) | The Base UI provider and hook already expose the expected API. Reviewed installed definitions and RTL use in dependent components. | This module has no independent catalog demo. |

## Display, feedback and messaging

### Notices and inline signals

| Component | Finding and change | Caveat |
|---|---|---|
| [Alert](../src/components/ui/alert.tsx) | Fixed the 96px reservation for any action. A content-sized grid column now holds the action, with breakable title and description text. | Action and icon stay aligned in the same row group. |
| [Badge](../src/components/ui/badge.tsx) | Bounded pill width and added press feedback for link and button renders, the signal focus ring on ink, and reduced-motion handling. Retained status dots and stock variant aliases. | Caller-provided SVG and inline content retain their DOM positions. |
| [Avatar](../src/components/ui/avatar.tsx) | Made the decorative rim pointer-transparent, moved the status marker to the logical end and applied the specified 6px group overlap across sizes. | Accessible presence labels remain caller-provided. |
| [Kbd](../src/components/ui/kbd.tsx) | Adopted the registered mono font stack for key glyphs and aligned the group props with its existing native `kbd` element. | The tooltip styling and grouped shortcut markup remain compatible. |
| [Marker](../src/components/ui/marker.tsx) | Allowed long marker labels to yield space to the flanking divider and used logical inline gaps and reduced-motion links. Reviewed via Stopped Run and Multi-Agent Chat Thread. | The marker is an internal composition primitive. |

### Slabs and layout

| Component | Finding and change | Caveat |
|---|---|---|
| [Card](../src/components/ui/card.tsx) | Bounded the header container, let the title column shrink beside an action and let footer controls wrap in narrow cards. | Existing flat and ringed options retain their default behavior. |
| [Empty](../src/components/ui/empty.tsx) | Matched the base empty state to the specified slab, standard 20px padding and optional ring. Let heading and description text break in panels. | Default surface changes to `bg-card`. |
| [Item](../src/components/ui/item.tsx) | Fixed one-line title clamping, allowed content to shrink inside a row and exposed the outline ring through `stroke`. | Existing outline items remain stroked by default. |
| [Separator](../src/components/ui/separator.tsx) | Retained Base UI orientation and existing hairline. Checked horizontal, vertical, menu and thread compositions. | Existing semantic behavior remains delegated to Base UI. |
| [Aspect Ratio](../src/components/ui/aspect-ratio.tsx) | Retained native CSS aspect-ratio sizing with caller override. Checked ratios, generating preview, media overlay and file grid. | Caller supplies a positive ratio and the containing width. |

### Loading primitives

| Component | Finding and change | Caveat |
|---|---|---|
| [Progress](../src/components/ui/progress.tsx) | Applied the fold curve to width changes and used logical auto-margin for values. Retained native label and value semantics and the existing reduced-motion behavior. | Consumer supplies the accessible name via label or ARIA props. |
| [Skeleton](../src/components/ui/skeleton.tsx) | Removed the static gradient from reduced-motion placeholders, leaving the specified track color. | Animation remains available in the default motion setting. |
| [Spinner](../src/components/ui/spinner.tsx) | Matched the 2px stroke and 8% track opacity, and expressed the 270-degree arc with a normalized path length. | Track continues to derive from the spinner color on dark fills and status colors. |

### Motion and overflow

| Component | Finding and change | Caveat |
|---|---|---|
| [Carousel](../src/components/ui/carousel.tsx) | Synced Embla direction with the wrapper, added RTL layout and controls, preserved controls inside carousel slides, and composed navigation handlers without dropping built-in edge behavior. | Default navigation still renders outboard. Consumers provide enough outer space or reposition with classes. |
| [Resizable](../src/components/ui/resizable.tsx) | Added a larger coarse-pointer grip target, stronger keyboard focus and reduced-motion styles. | Panel sizing, keyboard resizing and collapse behavior remain delegated to the library. |
| [Scroll Area](../src/components/ui/scroll-area.tsx) | Put the horizontal fade on the correct edge in RTL, suspended the mask around a keyboard-focused descendant and showed the scrollbar during keyboard focus. | Uses Base UI overflow measurements for the 24px fade. |

### Data display

| Component | Finding and change | Caveat |
|---|---|---|
| [Table](../src/components/ui/table.tsx) | Kept narrow tables scrolling within their wrapper and aligned labels and numeric columns logically. Removed the unnecessary client boundary and respected reduced motion. | Sort and selection semantics remain caller-provided. |
| [Chart](../src/components/ui/chart.tsx) | Removed the width cap that hid plots. Escaped generated CSS selectors and declarations, rendered styles without raw HTML, retained the keyboard chart under a named region, and added a stable formatter, legend label fallback and reduced-motion dimming. | Default numeric formatting explicitly uses English (US). The tooltip formatter remains customizable. |

### Messaging and attachments

| Component | Finding and change | Caveat |
|---|---|---|
| [Message](../src/components/ui/message.tsx) | Allowed long words and links to fit narrow message columns and let header and footer metadata wrap. | Sender identity and live announcements remain part of the composed message and thread. |
| [Bubble](../src/components/ui/bubble.tsx) | Added the optional outline ring, higher contrast destructive prose, a signal focus ring on ink and reduced-motion feedback. Mirrored reaction placement logically. | Reviewed through the Message demos. |
| [Message Scroller](../src/components/ui/message-scroller.tsx) | Added visible keyboard viewport focus and honored reduced motion in the primitive scroll button, including shared conversation consumers. | Core scrolling behavior stays in the shadcn primitive. |
| [Attachment](../src/components/ui/attachment.tsx) | Bounded minimum tile width by its container, added an optional ring and keyboard-specific focus, and improved error-description contrast. | Icon, filename, error text and action labels remain data supplied by the attachment consumer. |

### Trace and code

| Component | Finding and change | Caveat |
|---|---|---|
| [Trace](../src/components/ui/trace.tsx) | Added accessible status text, removed dimming from pending labels, kept narrow descriptions truncatable, and mirrored the disclosure direction. Reviewed through Run Activity and Trace Waterfall. | The consumer still supplies visual status icons. |
| [Code Block](../src/components/ui/code-block.tsx) | Honored cancellation before clipboard writes, handled unavailable and failed clipboard calls, refreshed copy feedback on each success and guarded against late responses superseding newer feedback. Improved soft-wrap behavior. | Programmatic copy still requires browser clipboard access. |
