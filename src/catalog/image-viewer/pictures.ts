import type { ViewerImage } from "@/components/ui/image-viewer"

// Drawn stand-ins for generated pictures, so the demos fetch nothing.
const svg = (width: number, height: number, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif">${body}</svg>`)}`

type Tin = { wall: [string, string]; table: [string, string]; tin: string; label: string; ink: string; blend: string; motif: string }

const rings = (color: string) => [150, 118, 86, 54].map((r, i) => `<circle cx="800" cy="640" r="${r}" fill="${color}" opacity="${0.25 + i * 0.25}"/>`).join("")
const hills = (a: string, b: string, c: string) =>
  `<circle cx="868" cy="575" r="44" fill="${a}"/><path d="M590 700q90-120 190-40t230-60v190H590Z" fill="${b}"/><path d="M590 740q130-70 230-10t190-30v90H590Z" fill="${c}"/>`
const leaves = (color: string) =>
  Array.from({ length: 5 }, (_, row) => Array.from({ length: 6 }, (_, column) => `<path d="M${628 + column * 70 + (row % 2) * 34} ${540 + row * 56}q26-34 0-62q-26 28 0 62" fill="${color}" opacity="${0.55 + ((row + column) % 3) * 0.2}"/>`).join("")).join("")
const stripes = (a: string, b: string) => Array.from({ length: 7 }, (_, i) => `<rect x="590" y="${496 + i * 42}" width="420" height="${30 - i * 3.6}" fill="${i % 2 ? a : b}"/>`).join("")

const tin = ({ wall, table, tin, label, ink, blend, motif }: Tin) =>
  svg(1600, 1200, `<defs>
<linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${wall[0]}"/><stop offset="1" stop-color="${wall[1]}"/></linearGradient>
<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${table[0]}"/><stop offset="1" stop-color="${table[1]}"/></linearGradient>
<linearGradient id="r"><stop stop-color="#000" stop-opacity=".34"/><stop offset=".2" stop-color="#fff" stop-opacity=".3"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
<filter id="b" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="22"/></filter>
<clipPath id="c"><path d="M590 460q210 56 420 0v360q-210 56-420 0Z"/></clipPath></defs>
<rect width="1600" height="1200" fill="url(#w)"/>
<path d="M0 0h620L240 860H0Z" fill="#fff" opacity=".12"/>
<rect y="860" width="1600" height="340" fill="url(#t)"/>
<ellipse cx="910" cy="960" rx="330" ry="40" fill="#000" opacity=".38" filter="url(#b)"/>
<path d="M590 340v600q210 60 420 0V340Z" fill="${tin}"/>
<g clip-path="url(#c)"><rect x="590" y="440" width="420" height="440" fill="${label}"/>${motif}</g>
<g fill="${ink}" text-anchor="middle"><text x="800" y="420" font-size="46" letter-spacing="14" fill="${label}">HALDEN</text>
<text x="800" y="888" font-size="24" letter-spacing="5" fill="${label}">${blend.toUpperCase()}</text>
<text x="800" y="918" font-size="10" letter-spacing="1.2" fill="${label}">LOOSE LEAF, 100 G. STEEP 3 MIN AT 80 C. LOT 0417</text></g>
<path d="M590 340v600q210 60 420 0V340Z" fill="url(#r)"/>
<path d="M578 250v92q222 62 444 0v-92Z" fill="${tin}"/><path d="M578 250v92q222 62 444 0v-92Z" fill="url(#r)"/>
<ellipse cx="800" cy="250" rx="222" ry="48" fill="${tin}"/><ellipse cx="800" cy="250" rx="222" ry="48" fill="#fff" opacity=".2"/>
<ellipse cx="800" cy="253" rx="196" ry="38" fill="${tin}"/>
<ellipse cx="1240" cy="1006" rx="150" ry="20" fill="#000" opacity=".3" filter="url(#b)"/>
<path d="M1120 880q0 122 110 122t110-122Z" fill="${label}"/><path d="M1120 880q0 122 110 122t110-122Z" fill="url(#r)" opacity=".6"/>
<ellipse cx="1230" cy="880" rx="110" ry="25" fill="${label}"/><ellipse cx="1230" cy="884" rx="94" ry="18" fill="#a9682a"/>`)

const TINS: ViewerImage[] = [
  {
    src: tin({ wall: ["#f4e3cf", "#dfb98f"], table: ["#c98f5e", "#8f5a35"], tin: "#1f4a43", label: "#f3ead8", ink: "#1f4a43", blend: "Morning ridge", motif: hills("#e2703a", "#7fa08a", "#1f4a43") }),
    alt: "Dark green tea tin with hills and an orange sun on the label, beside a full cup",
    title: "Morning ridge",
    caption: "Concept 1. The hills on the label match the garden in the brief.",
    width: 1600, height: 1200, download: "halden-morning-ridge.svg",
  },
  {
    src: tin({ wall: ["#cfd9ef", "#90a4d0"], table: ["#5c6ea3", "#36426d"], tin: "#e9b23c", label: "#253058", ink: "#253058", blend: "Late harbor", motif: rings("#e9b23c") }),
    alt: "Yellow tea tin with a glowing moon on a navy label, beside a full cup",
    title: "Late harbor",
    caption: "Concept 2. Reads best from across a shop, and prints in two colors.",
    width: 1600, height: 1200, download: "halden-late-harbor.svg",
  },
  {
    src: tin({ wall: ["#f7d9d2", "#e8a598"], table: ["#d4776a", "#93443f"], tin: "#f6efe6", label: "#b23a3a", ink: "#f6efe6", blend: "Red orchard", motif: leaves("#f4c7a5") }),
    alt: "Cream tea tin with a pattern of leaves on a red label, beside a full cup",
    title: "Red orchard",
    caption: "Concept 3. The leaf pattern wraps the whole tin with no seam.",
    width: 1600, height: 1200, download: "halden-red-orchard.svg",
  },
  {
    src: tin({ wall: ["#dbe9dc", "#a4c5ab"], table: ["#6f9a7c", "#41644d"], tin: "#e86f3c", label: "#f8f1e2", ink: "#e86f3c", blend: "Field notes", motif: stripes("#2f6b52", "#f0b35a") }),
    alt: "Orange tea tin with thinning green and yellow stripes on the label, beside a full cup",
    title: "Field notes",
    caption: "Concept 4. Each stripe is one week of the harvest.",
    width: 1600, height: 1200, download: "halden-field-notes.svg",
  },
]

const ORDERS = [
  ["Maren Voss", "Morning ridge, 3 tins", "$54.00"], ["Theo Lindqvist", "Late harbor, 1 tin", "$18.00"], ["Priya Raman", "Red orchard, 2 tins", "$36.00"],
  ["Jonas Beck", "Field notes, 6 tins", "$99.00"], ["Aiko Mori", "Morning ridge, 1 tin", "$18.00"], ["Luca Ferri", "Late harbor, 4 tins", "$68.00"],
]

/** A full page capture, five times taller than it is wide. */
const LONG_PAGE: ViewerImage = {
  src: svg(800, 4000, `<rect width="800" height="4000" fill="#fff"/><rect width="800" height="72" fill="#1f4a43"/><text x="40" y="45" font-size="20" letter-spacing="5" fill="#fff">HALDEN</text><text x="640" y="44" font-size="14" fill="#cfe0da">Shop   Orders</text>
${Array.from({ length: 6 }, (_, block) => {
    const y = 120 + block * 645
    return `<text x="40" y="${y + 30}" font-size="30" font-weight="500" fill="#17181a">${["Orders today", "Orders on Tuesday", "Orders on Monday", "Orders on Sunday", "Orders on Saturday", "Orders on Friday"][block]}</text><text x="40" y="${y + 60}" font-size="15" fill="#6f6e68">6 orders, $293.00</text>
${ORDERS.map(([who, what, sum], row) => `<rect x="40" y="${y + 90 + row * 82}" width="720" height="70" rx="12" fill="#f4f4f2"/><circle cx="78" cy="${y + 125 + row * 82}" r="17" fill="${["#7fa08a", "#e9b23c", "#b23a3a", "#e86f3c", "#253058", "#d77bf2"][(row + block) % 6]}"/><text x="112" y="${y + 120 + row * 82}" font-size="15" font-weight="500" fill="#17181a">${who}</text><text x="112" y="${y + 141 + row * 82}" font-size="13" fill="#6f6e68">${what}</text><text x="736" y="${y + 130 + row * 82}" text-anchor="end" font-size="15" fill="#17181a">${sum}</text>`).join("")}`
  }).join("")}`),
  alt: "Full page capture of the Halden orders list, six days long",
  title: "orders-full-page.png",
  caption: "A long page opens at its top, at a size you can read. Scroll to move down it.",
  width: 800, height: 4000,
}

/** A panorama, more than five times wider than it is tall. */
const PANORAMA: ViewerImage = {
  src: svg(4800, 900, `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8fb4d9"/><stop offset="1" stop-color="#fbe3c0"/></linearGradient></defs><rect width="4800" height="900" fill="url(#s)"/><circle cx="3300" cy="300" r="90" fill="#fff6dd"/>
${[["#9db6bf", 470, 190], ["#6f978f", 580, 150], ["#3f7466", 690, 110], ["#1f4a43", 790, 60]].map(([fill, base, rise], layer) => `<path d="M0 900V${base}${Array.from({ length: 16 }, (_, i) => `q150 ${(i + layer) % 2 ? rise : -Number(rise)} 300 0`).join("")}V900Z" fill="${fill}"/>`).join("")}
${Array.from({ length: 60 }, (_, i) => `<path d="M${40 + i * 80} ${868 + (i % 3) * 6}l14-44 14 44Z" fill="#12332e"/>`).join("")}`),
  alt: "Panorama of tea hills under a low sun",
  title: "halden-valley-panorama.jpg",
  caption: "A panorama opens at its left end. Drag, or use the arrow keys, to travel along it.",
  width: 4800, height: 900,
}

export { LONG_PAGE, PANORAMA, TINS }
