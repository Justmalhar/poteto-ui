// Photographs the hero for src/app/opengraph-image.jpg, from a running site. Rerun it when the hero changes:
//   PLAYWRIGHT=/path/to/playwright-core/index.mjs CHROME=/path/to/browser SITE=http://localhost:3000 node scripts/share-image.mjs
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core")
const file = fileURLToPath(new URL("../src/app/opengraph-image.jpg", import.meta.url))
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, colorScheme: "light" })
  await page.goto(process.env.SITE ?? "http://localhost:3000", { waitUntil: "load" })
  await page.waitForTimeout(800)
  // Scrolling past the reply finishes it, and it stays finished back at the top.
  const scroll = (top) => page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top)
  await scroll(630 * 1.4)
  await page.waitForTimeout(700)
  await scroll(0)
  await page.addStyleTag({
    content: `nextjs-portal, .coast-title > :not(h1) { display: none !important }
      header :is(nav, button, a:not([aria-label*="Poteto"], [href="/"])) { visibility: hidden !important }
      .coast-title { padding-top: 84px !important }
      .coast-title h1 { font-size: 76px !important }
      .coast-window { translate: 0 238px !important }
      .exploded-stage { --fit: 0.82 !important }
      .exploded-window { height: 740px !important }`,
  })
  await page.waitForTimeout(1500)
  const { size } = await sharp(await page.screenshot()).resize(1200, 630).jpeg({ quality: 88, mozjpeg: true }).toFile(file)
  console.log(`${file}: ${Math.round(size / 1024)} KB`)
} finally {
  await browser.close()
}
