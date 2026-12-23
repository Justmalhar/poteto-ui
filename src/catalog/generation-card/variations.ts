const svg = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice">${body}</svg>`)}`

/** One kiosk by the sea, painted in the light of a different hour. */
export function kiosk({ sky, sea, sand, roof, sun, x }: { sky: string; sea: string; sand: string; roof: string; sun: string; x: number }) {
  const stripes = [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${84 + i * 22} 128h22v22a11 11 0 0 1-22 0Z" fill="${i % 2 ? "#fff" : roof}"/>`).join("")
  return svg(
    `<rect width="300" height="300" fill="${sky}"/><circle cx="${x}" cy="66" r="24" fill="${sun}"/><rect y="150" width="300" height="70" fill="${sea}"/><rect y="214" width="300" height="86" fill="${sand}"/><rect x="92" y="134" width="116" height="112" fill="#fff"/><rect x="106" y="162" width="88" height="38" fill="${sea}"/><rect x="88" y="200" width="124" height="8" fill="${roof}"/><path d="M96 104h108l12 24H84Z" fill="${roof}"/>${stripes}`
  )
}

export const KIOSKS = [
  { id: "noon", alt: "A striped kiosk on a bright beach at noon", src: kiosk({ sky: "#bfe3ff", sea: "#3d7bff", sand: "#ffe9b8", roof: "#e5484d", sun: "#ffffff", x: 60 }) },
  { id: "dusk", alt: "The kiosk at dusk under a pink sky", src: kiosk({ sky: "#ffc9c2", sea: "#8a5bd6", sand: "#f3c9a5", roof: "#ff7a1a", sun: "#ffbe1a", x: 238 }) },
  { id: "morning", alt: "The kiosk on a pale green morning", src: kiosk({ sky: "#e6f4e1", sea: "#2fa58a", sand: "#f7ecd2", roof: "#1f9d55", sun: "#ffe07a", x: 232 }) },
  { id: "night", alt: "The kiosk by moonlight", src: kiosk({ sky: "#1b2350", sea: "#101a3d", sand: "#3a3f63", roof: "#d77bf2", sun: "#f4f1de", x: 70 }) },
]
