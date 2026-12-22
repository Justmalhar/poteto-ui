// Photographs the screens the top menu shows, in light and dark, from a running site. The menu draws these
// stills instead of live demos, so opening a panel mounts nothing. Rerun it when one of the screens changes:
//   PLAYWRIGHT=/path/to/playwright-core/index.mjs node src/components/docs/menu-art/capture.mjs [name,name]
// PLAYWRIGHT is only needed when playwright-core is not installed here. CHROME points at a browser binary.
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core")
const base = process.env.SITE ?? "http://localhost:4200"
const only = process.argv[2]?.split(",")
const here = fileURLToPath(new URL(".", import.meta.url))

// width is the window the screen is laid out in; the shorter it is, the larger things read in the tile.
const SCREEN = { width: 1040, tile: [464, 290] }
const COVER = { width: 371, tile: [464, 216] }
const shots = {
  "chat-starter": SCREEN, "coding-agent": SCREEN, "research-chat": SCREEN, "image-studio": SCREEN,
  "mission-control": SCREEN, "model-analytics": SCREEN, "usage-dashboard": SCREEN, "evals-dashboard": SCREEN,
  "hero-section": SCREEN, "feature-showcase": SCREEN, "pricing-section": SCREEN, "changelog-section": SCREEN,
  composer: COVER, "flight-card": { ...COVER, width: 500 }, chart: COVER,
}

// A dev server reloads the page when a file changes, so a shot that is cut short gets another go.
async function shoot(page, name, tries = 10) {
  try {
    await page.goto(`${base}/preview/${name}/${name}-1`, { waitUntil: "load" })
    await page.waitForTimeout(1600)
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}*{caret-color:transparent!important}" })
    return await page.screenshot()
  } catch (error) {
    if (tries === 1) throw error
    await new Promise((resolve) => setTimeout(resolve, 3000))
    return shoot(page, name, tries - 1)
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROME })
try {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ colorScheme: theme, deviceScaleFactor: 1.25, reducedMotion: "reduce" })
    const page = await context.newPage()
    for (const [name, { width, tile }] of Object.entries(shots)) {
      if (only && !only.includes(name)) continue
      await page.setViewportSize({ width, height: Math.round((width * tile[1]) / tile[0]) })
      const png = await shoot(page, name)
      await sharp(png).resize(...tile).webp({ quality: 82 }).toFile(`${here}${name}-${theme}.webp`)
      console.log(name, theme)
    }
    await context.close()
  }
} finally {
  await browser.close()
}
