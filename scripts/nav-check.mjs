// Drives the top bar by mouse, keyboard and touch against a running site, and exits 1 when something regresses:
//   PLAYWRIGHT=/path/to/playwright-core/index.mjs CHROME=/path/to/browser node scripts/nav-check.mjs http://localhost:3000
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core")
const base = process.argv[2] ?? "http://localhost:3000"
const b = await chromium.launch({ executablePath: process.env.CHROME })
let failed = 0; const ok = (pass, what, detail = "") => { if (!pass) failed++; console.log(pass ? "ok  " : "FAIL", what, detail) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), MENUS = ["Components", "Templates", "Dashboards", "Sections", "Docs"]
let p
const fresh = async (o) => { await p?.context().close(); p = await (await b.newContext(o)).newPage(); p.on("pageerror", (e) => ok(false, "page error", e.message.slice(0, 160))) }
const go = async (path) => { await p.goto(base + path, { waitUntil: "load" }); await p.addStyleTag({ content: "nextjs-portal{display:none!important}" }); await sleep(900) }
const menu = (n) => p.locator("header").getByRole("button", { name: n, exact: true }).first()
const openMenu = () => p.evaluate(() => document.querySelector("header [data-popup-open]")?.textContent.trim() ?? "closed")
const active = () => p.evaluate(() => (document.activeElement?.ariaLabel || document.activeElement?.textContent || document.activeElement?.tagName || "").trim().slice(0, 40))
const popup = () => p.evaluate(() => { const r = document.querySelector("[data-slot=navigation-menu-content]")?.closest("[data-side]")?.getBoundingClientRect(); return r && { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } })
const centre = async (l) => { const r = await l.boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } }
try {
  await fresh({ viewport: { width: 1280, height: 860 } })
  await go("/components/tool-call")
  const boxes = {}
  for (const n of MENUS) { const t = await centre(menu(n)); await p.mouse.move(t.x, t.y); await sleep(700); boxes[n] = await popup(); await p.mouse.move(640, 855); await sleep(450) }
  const xs = new Set(Object.values(boxes).map((r) => `${r?.x} ${r?.w}`)); ok(xs.size === 1, "every panel opens in the same place at the same width", [...xs].join(" | "))
  ok(Object.values(boxes).every((r) => r.y + r.h <= 860 && r.x + r.w <= 1280), "panels fit the window")
  for (const n of MENUS) for (const ms of [300, 700]) {
    let gap = 99, end, tries = 0
    while (gap > 35 && tries++ < 4) { // a stalled test machine is not a regression, so repeat when the moves came in late
      await p.mouse.move(640, 855); await sleep(450); const t = await centre(menu(n)); await p.mouse.move(t.x, t.y); await sleep(500); const r = await popup()
      const right = r.x + r.w / 2 > t.x, to = { x: right ? r.x + r.w - 24 : r.x + 24, y: r.y + 90 }, steps = Math.round(ms / 10)
      await p.evaluate(() => { window.__g = { n: 0, last: 0, max: 0 }; window.__f ??= addEventListener("mousemove", () => { const t = performance.now(); if (__g.n++) __g.max = Math.max(__g.max, t - __g.last); __g.last = t }, true) ?? 1 })
      const t0 = performance.now(); for (let i = 1; i <= steps; i++) { await p.mouse.move(t.x + ((to.x - t.x) * i) / steps, t.y + ((to.y - t.y) * i) / steps); const w = t0 + (ms * i) / steps - performance.now(); if (w > 1) await sleep(w) }
      await sleep(300); end = await openMenu(); gap = await p.evaluate(() => __g.max)
    }
    ok(end === n, `diagonal from ${n} in ${ms} ms keeps its panel`, `${end}, largest gap ${Math.round(gap)} ms`)
  }
  await p.mouse.move(640, 855); await sleep(450); await p.evaluate(() => { window.__seen = []; new MutationObserver(() => { const n = document.querySelector("header [data-popup-open]"); if (n) __seen.push(n.textContent.trim()) }).observe(document.querySelector("header"), { subtree: true, attributes: true, attributeFilter: ["data-popup-open"] }) })
  await p.mouse.move(960, 28); for (let x = 960; x > 290; x -= 24) await p.mouse.move(x, 28); await p.mouse.move(290, 300); await sleep(300)
  ok(!(await p.evaluate(() => __seen.length)), "sweeping across the bar opens nothing", (await p.evaluate(() => __seen.join(" "))))

  await go("/components/tool-call"); await p.mouse.move(640, 855)
  await p.keyboard.press("Tab"); ok(/skip/i.test(await active()), "the first Tab reaches a skip link", await active())
  await p.keyboard.press("Enter"); await sleep(200); await p.keyboard.press("Tab"); ok(await p.evaluate(() => !!document.activeElement.closest("main")), "the skip link moves focus into the page", await active())
  await menu("Templates").focus(); await p.keyboard.press("Enter"); await sleep(500); ok((await openMenu()) === "Templates", "Enter opens a panel", await openMenu())
  await p.keyboard.press("Tab"); ok(await p.evaluate(() => !!document.activeElement.closest("[data-slot=navigation-menu-content]")), "Tab moves into the panel", await active())
  await p.keyboard.press("Escape"); await sleep(500); ok((await openMenu()) === "closed" && (await active()) === "Templates", "Escape closes it and returns focus", await active())
  await p.keyboard.press("ArrowRight"); ok((await active()) === "Dashboards", "ArrowRight moves to the next menu", await active())
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press("/"); await sleep(600); ok(await p.evaluate(() => document.activeElement.matches("[cmdk-input]")), "/ opens search")
  const rows = await p.locator("[cmdk-item]").count(); ok(rows <= 20, "search is short before typing", `${rows} rows`)
  await p.keyboard.type("tool call"); await sleep(300); ok(/^Tool Call/.test(await p.locator("[cmdk-item]").first().textContent()), "typing finds the component first")
  ok(await p.evaluate(() => document.querySelector("[cmdk-item]")?.getAttribute("aria-selected") === "true"), "the best match is selected"); await p.keyboard.press("Enter"); await sleep(1500); ok(p.url().endsWith("/components/tool-call"), "Enter opens it", p.url())
  await p.keyboard.press("/"); await sleep(500); await p.keyboard.type("zzzz"); await sleep(300); ok(/Nothing matches/.test(await p.locator("[cmdk-list]").innerText()), "a search with no match says so"); await p.keyboard.press("Escape"); await sleep(400)
  const label = () => p.locator("header").getByRole("button", { name: /theme/i }).first().evaluate((e) => (e.ariaLabel || e.innerText).trim()); const was = await label(); await p.locator("header").getByRole("button", { name: /theme/i }).first().click(); await sleep(900); ok(was !== (await label()), "the theme button names what it will do", `${was} / ${await label()}`)

  await go("/"); const hero = await p.evaluate(() => document.querySelector("[data-hero]")?.offsetHeight ?? 0), solid = () => p.evaluate(() => document.querySelector("header").hasAttribute("data-scrolled"))
  if (hero) { await p.evaluate((y) => scrollTo(0, y), hero * 0.6); await sleep(400); ok(!(await solid()), "the bar stays clear over the hero"); await p.evaluate((y) => scrollTo(0, y), hero + 80); await sleep(400); ok(await solid(), "and turns to glass after it") }
  if (hero) { await go("/docs/introduction"); await p.locator('a[href="/"]:visible').first().click(); await p.waitForURL(base + "/"); await sleep(2500); await p.evaluate((y) => scrollTo(0, y), hero * 0.6); await sleep(500); ok((await p.evaluate(() => scrollY)) > 100 && !(await p.evaluate(() => document.querySelector("header[data-landing]").hasAttribute("data-scrolled"))), "the bar is also clear after a link from the docs") }
  await go("/components/tool-call"); await p.mouse.move(640, 855); await menu("Components").hover(); await sleep(900); const art = await p.evaluate(() => [...document.querySelectorAll("[data-slot=navigation-menu-content] [data-menu-art]")].map((e) => getComputedStyle(e).backgroundImage)); ok(art.length === 3 && art.every((v) => v.startsWith("url")), "every tier in the Components panel has a picture", art.length)
  for (const [from, to, ms] of [["Components", "Dashboards", 150], ["Components", "Templates", 60], ["Docs", "Sections", 150], ["Dashboards", "Components", 300]]) { // along the bar, with real mouse moves: hover() refuses while Base UI shields the page
    await p.mouse.move(640, 855); await sleep(500); const s = await centre(menu(from)), t = await centre(menu(to)); await p.mouse.move(s.x, s.y); await sleep(600)
    for (let i = 1; i <= 10; i++) { await p.mouse.move(s.x + ((t.x - s.x) * i) / 10, t.y); await sleep(ms / 10) } await sleep(250); ok((await openMenu()) === to, `moving along the bar from ${from} opens ${to}`, await openMenu()) }
  await p.mouse.move(640, 855); await sleep(500); { const t = await centre(menu("Dashboards")); await p.mouse.move(t.x, t.y) } await sleep(700); ok(await p.evaluate(() => { const c = [...document.querySelectorAll("[data-slot=navigation-menu-content]")].pop(); return c.querySelectorAll("[data-menu-art]").length === 4 && !c.querySelector("iframe, [data-slot=sidebar], canvas, svg.recharts-surface") }), "screens are pictures, not live demos")

  await fresh({ viewport: { width: 320, height: 700 }, hasTouch: true, isMobile: true }); await go("/")
  const small = (scope) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.checkVisibility() && e.offsetWidth > 1).map((e) => { const r = e.getBoundingClientRect(), a = getComputedStyle(e, "::after"), grown = a.content !== "none" && a.position === "absolute"; return [(e.ariaLabel || e.textContent).trim().slice(0, 18), Math.round(Math.max(r.width, grown ? parseFloat(a.width) || 0 : 0)), Math.round(Math.max(r.height, grown ? parseFloat(a.height) || 0 : 0))] }).filter(([, w, h]) => w < 44 || h < 44), scope)
  ok(!(await small("header:has([data-slot=navigation-menu-list]) a, header:has([data-slot=navigation-menu-list]) button")).length, "bar targets are at least 44px on touch", JSON.stringify(await small("header:has([data-slot=navigation-menu-list]) a, header:has([data-slot=navigation-menu-list]) button")))
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no sideways scroll at 320")
  await p.locator("header").getByRole("button", { name: "Open navigation" }).first().tap(); await sleep(700); const sheet = p.locator("[data-slot=sheet-content]"); ok(await sheet.isVisible(), "the menu button opens the sheet")
  ok(!(await small("[data-slot=sheet-content] a, [data-slot=sheet-content] button, [data-slot=sheet-content] summary")).length, "sheet targets are at least 44px", JSON.stringify(await small("[data-slot=sheet-content] a, [data-slot=sheet-content] button, [data-slot=sheet-content] summary")))
  ok(await p.evaluate(() => /hidden|clip/.test(getComputedStyle(document.body).overflowY + getComputedStyle(document.documentElement).overflowY)), "the page behind is locked")
  await sheet.getByText("Templates", { exact: true }).tap(); await sleep(500); ok(await sheet.isVisible().catch(() => false), "a section opens inside the sheet")
  const link = sheet.getByRole("link", { name: "Chat Starter" }); if (!(await link.isVisible().catch(() => false))) await sheet.locator("summary").first().tap({ timeout: 2000 }).catch(() => {})
  await link.tap({ timeout: 2000 }).catch(() => {}); await p.waitForURL("**/components/chat-starter", { timeout: 15000 }).catch(() => {}); await sleep(600)
  ok(p.url().endsWith("/components/chat-starter") && !(await sheet.isVisible().catch(() => false)), "a tap there goes to the page and closes the sheet", p.url().replace(base, ""))
} catch (e) { ok(false, "the script stopped", e.message.slice(0, 300)) } finally { await b.close() }
console.log(failed ? `${failed} failed` : "all passed"); process.exit(failed ? 1 : 0)
