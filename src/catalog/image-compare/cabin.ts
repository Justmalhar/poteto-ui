// One drawn scene in several edits, so the two sides line up to the pixel and the demos fetch nothing.
type Edit = { sky: [string, string, string]; far: string; mid: string; near: string; water: [string, string]; wood: string; roof: string; window: string; sun: [number, number, string]; stars?: boolean; canoe?: boolean; snow?: boolean }

const pine = (x: number, y: number, size: number, fill: string, snow?: boolean) =>
  [0, 1, 2].map((i) => `<path d="M${x} ${y - size * (1 - i * 0.22)}l${size * (0.2 + i * 0.07)} ${size * 0.42}h-${size * (0.4 + i * 0.14)}Z" fill="${fill}"/>${snow ? `<path d="M${x} ${y - size * (1 - i * 0.22)}l${size * 0.1} ${size * 0.2}h-${size * 0.2}Z" fill="#fff" opacity=".85"/>` : ""}`).join("")

const cabin = ({ sky, far, mid, near, water, wood, roof, window: light, sun, stars, canoe, snow }: Edit) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${water[0]}"/><stop offset="1" stop-color="${water[1]}"/></linearGradient>
<filter id="b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="26"/></filter></defs>
<rect width="1600" height="680" fill="url(#s)"/>
${stars ? Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 397) % 1600}" cy="${(i * 151) % 380}" r="${1 + (i % 3) * 0.7}" fill="#fff" opacity="${0.4 + (i % 4) * 0.15}"/>`).join("") : ""}
<circle cx="${sun[0]}" cy="${sun[1]}" r="110" fill="${sun[2]}" opacity=".5" filter="url(#b)"/><circle cx="${sun[0]}" cy="${sun[1]}" r="52" fill="${sun[2]}"/>
<path d="M0 660V430L190 270l130 120 170-210 220 250 160-130 190 170 180-200 210 190 150-90v360Z" fill="${far}"/>
${snow ? `<path d="M490 180l-70 86 48-8 26 28 30-34 34 6Z" fill="#fff"/><path d="M190 270l-58 50 40-4 24 22 30-32Z" fill="#fff"/><path d="M1240 270l-56 62 40-6 22 24 26-30 30 4Z" fill="#fff"/>` : ""}
<path d="M0 680V540q200-90 420-20t460-40 420 20 300-40v220Z" fill="${mid}"/>
<rect y="670" width="1600" height="330" fill="url(#w)"/>
<ellipse cx="${sun[0]}" cy="760" rx="60" ry="80" fill="${sun[2]}" opacity=".35" filter="url(#b)"/>
${[720, 770, 830, 900].map((y, i) => `<path d="M${120 + i * 170} ${y}h${360 - i * 40}M${900 + i * 70} ${y + 22}h${300 - i * 30}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".16"/>`).join("")}
<path d="M880 690q120-70 360-70t360-20v110H880Z" fill="${near}"/>
${[[930, 670, 190], [1010, 660, 260], [1420, 640, 300], [1500, 640, 220], [1570, 640, 280]].map(([x, y, size]) => pine(x, y, size, near, snow)).join("")}
<g><path d="M1090 640V500h240v140Z" fill="${wood}"/>${[520, 545, 570, 595, 620].map((y) => `<path d="M1090 ${y}h240" stroke="#000" stroke-width="2" opacity=".18"/>`).join("")}
<path d="M1062 512l148-112 148 112Z" fill="${roof}"/>${snow ? `<path d="M1062 512l148-112 148 112-20-4-30 6-34-8-40 8-40-6-38 8-40-8-26 6Z" fill="#fff" transform="translate(0 -12)"/>` : ""}
<rect x="1280" y="400" width="26" height="66" fill="${roof}"/>
${stars ? `<rect x="1112" y="532" width="196" height="70" fill="${light}" opacity=".6" filter="url(#b)"/>` : ""}
<rect x="1116" y="540" width="56" height="50" rx="3" fill="${light}"/><rect x="1248" y="540" width="56" height="50" rx="3" fill="${light}"/><rect x="1186" y="548" width="46" height="92" rx="3" fill="${roof}"/>
<path d="M1144 540v50M1116 565h56M1276 540v50M1248 565h56" stroke="${wood}" stroke-width="4"/></g>
<path d="M1000 712h260v12h-260Z" fill="${wood}"/>${[1010, 1090, 1170, 1240].map((x) => `<rect x="${x}" y="712" width="10" height="52" fill="${wood}"/>`).join("")}
${canoe ? `<g transform="translate(-330 -45)"><path d="M470 800q150 74 330 0q-24 66-165 66T470 800Z" fill="#d6452f"/><path d="M500 806q130 36 270 0" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/></g>` : ""}
</svg>`)}`

const DAY: Edit = { sky: ["#7fb2e5", "#b9dbf3", "#eaf3ee"], far: "#8ea6b8", mid: "#6f9a82", near: "#2f5d4b", water: ["#8dbdd6", "#3f7f9d"], wood: "#a8734a", roof: "#5b4036", window: "#cfe3ea", sun: [360, 170, "#fff8df"] }
const DUSK: Edit = { sky: ["#232a63", "#8a5aa8", "#f59a6b"], far: "#4c4a80", mid: "#38406b", near: "#161d38", water: ["#b2688f", "#262b5c"], wood: "#5f3f3c", roof: "#241c2b", window: "#ffcf6b", sun: [360, 540, "#ffd9a0"], stars: true }

const CABIN = {
  day: cabin(DAY),
  dusk: cabin(DUSK),
  canoe: cabin({ ...DAY, canoe: true }),
  winter: cabin({ ...DAY, sky: ["#b7c8da", "#d9e2ec", "#f4f5f6"], far: "#a9b7c6", mid: "#dfe6ec", near: "#4a6a68", water: ["#cfdbe4", "#8aa5b8"], snow: true }),
}

export { CABIN }
