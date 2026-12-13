// Rendered-experience eval for the install flow, the header and the scrollbars.
//
// The gate tests in scripts/ read source files. This eval loads the built site
// (`pnpm build` first, which writes out/) in a real Chromium and scores what a
// visitor actually sees:
//
//   - install fallback: on each page with an install box, phones and systems
//     it cannot recognise keep the first tab (desktop systems are scored by
//     scripts/install-flow.eval.mjs)
//   - header: at phone, tablet, laptop and desktop widths nothing spills past
//     the screen edge, the current page is marked, and below laptop width the
//     menu opens, shows every page and closes on Escape
//   - scrollbars: a box that scrolls sideways still scrolls, and shows no bar
//
// Every case scores 1 or 0. The run passes when the share of passing cases is
// at or above PASS_THRESHOLD. No LLM calls: the checks are rendered-DOM checks,
// so it is cheap enough to run before every ship.
//
// Run: pnpm build && pnpm eval
// Browser: EVAL_CHROMIUM (or PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, as the install-flow
// eval uses), or Playwright's own Chromium
// (`npx playwright install chromium`).

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const PASS_THRESHOLD = 0.95;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "out");

// Desktop systems are covered by scripts/install-flow.eval.mjs; this eval
// covers the fallbacks: phones and systems it cannot recognise keep the first tab.
const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  unknown: "Mozilla/5.0 (compatible; ExampleBot/1.0)",
};
const EXPECTED_TAB = { iphone: "macOS", android: "macOS", unknown: "macOS" };
const EXPECTED_COMMAND = { macOS: "brew install Wizard-AIA/wizard/wizard" };
const INSTALL_PAGES = ["/", "/download", "/cli"];
const WIDTHS = { phone: [375, 760], tablet: [768, 900], laptop: [1024, 768], desktop: [1440, 900] };
const NAV_PAGES = ["/", "/security", "/docs/getting-started/installation"];

// --- a tiny static server for out/ -----------------------------------------
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain" };
async function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  for (const candidate of [clean, `${clean}.html`, join(clean, "index.html")]) {
    const full = join(outDir, candidate);
    if (!full.startsWith(outDir)) continue;
    try {
      if ((await stat(full)).isFile()) return full;
    } catch {
      // not this candidate; try the next
    }
  }
  return null;
}
function serve() {
  const server = createServer(async (req, res) => {
    const file = await resolveFile(req.url ?? "/");
    if (!file) {
      res.writeHead(404).end("not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(await readFile(file));
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

// --- cases -----------------------------------------------------------------
const results = [];
function record(name, pass, detail = "") {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
}

async function newPage(browser, base, { ua, width = 1280, height = 900 } = {}) {
  const context = await browser.newContext({ userAgent: ua, viewport: { width, height } });
  const page = await context.newPage();
  // Large media from blob storage is not needed for these checks.
  await page.route(/blob\.vercel-storage\.com/, (r) => r.abort());
  return { context, page, go: (path) => page.goto(base + path, { waitUntil: "networkidle" }) };
}

async function installFlow(browser, base) {
  for (const path of INSTALL_PAGES) {
    for (const [system, ua] of Object.entries(UA)) {
      const { context, page, go } = await newPage(browser, base, { ua });
      try {
        if (system === "unknown") {
          // Chromium's emulation still reports a platform of its own for an
          // unrecognised user agent; blank both so this case means "cannot tell".
          await page.addInitScript(() => {
            Object.defineProperty(Navigator.prototype, "userAgentData", { get: () => undefined });
            Object.defineProperty(Navigator.prototype, "platform", { get: () => "" });
          });
        }
        await go(path);
        await page.waitForTimeout(400);
        const tab = (await page.locator('button[aria-pressed="true"]').first().innerText()).trim();
        const command = (await page.locator("code").first().innerText()).trim();
        const wantTab = EXPECTED_TAB[system];
        const ok = tab === wantTab && command.startsWith(EXPECTED_COMMAND[wantTab]);
        record(`install ${path} ${system}`, ok, ok ? "" : `tab "${tab}", command "${command.slice(0, 50)}"`);
      } catch (e) {
        record(`install ${path} ${system}`, false, String(e).slice(0, 120));
      } finally {
        await context.close();
      }
    }
  }
}

async function header(browser, base) {
  for (const path of NAV_PAGES) {
    for (const [size, [width, height]] of Object.entries(WIDTHS)) {
      const { context, page, go } = await newPage(browser, base, { width, height });
      try {
        await go(path);
        const spill = await page.evaluate(() =>
          [...document.querySelectorAll("header *")].filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.right > window.innerWidth + 1;
          }).length,
        );
        record(`header fits ${path} ${size}`, spill === 0, spill ? `${spill} items past the edge` : "");

        const menuButton = page.locator('button[aria-controls="site-menu"]');
        if (await menuButton.isVisible()) {
          await menuButton.click();
          await page.waitForTimeout(300);
          const open = (await menuButton.getAttribute("aria-expanded")) === "true";
          const links = await page.locator("#site-menu a").count();
          await page.keyboard.press("Escape");
          await page.waitForTimeout(300);
          const closed = (await menuButton.getAttribute("aria-expanded")) === "false";
          record(`menu ${path} ${size}`, open && links >= 10 && closed, `open ${open}, ${links} links, closes on Escape ${closed}`);
        }
      } catch (e) {
        record(`header ${path} ${size}`, false, String(e).slice(0, 120));
      } finally {
        await context.close();
      }
    }
  }

  // The current page is marked in the desktop header.
  const { context, page, go } = await newPage(browser, base, { width: 1440 });
  try {
    await go("/security");
    const current = await page.locator('nav[aria-label="Main"] a[aria-current="page"]').allInnerTexts();
    record("header marks the current page", current.length === 1 && current[0].trim() === "Security", current.join(", "));
  } finally {
    await context.close();
  }
}

async function scrollbars(browser, base) {
  const { context, page, go } = await newPage(browser, base, { width: 375, height: 760 });
  try {
    await go("/security");
    const box = await page.evaluate(() => {
      const el = [...document.querySelectorAll("div")].find((d) => getComputedStyle(d).overflowX === "auto" && d.scrollWidth > d.clientWidth + 8);
      if (!el) return null;
      el.scrollLeft = 60;
      return { scrolled: el.scrollLeft > 0, bar: el.offsetHeight - el.clientHeight - parseFloat(getComputedStyle(el).borderTopWidth) - parseFloat(getComputedStyle(el).borderBottomWidth) };
    });
    record("wide table still scrolls sideways", Boolean(box?.scrolled), box ? "" : "no wide box found");
    record("wide table shows no scrollbar", box !== null && box.bar <= 0, box ? `bar ${box.bar}px` : "");
    const pageBar = await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth);
    record("page shows no scrollbar", pageBar === 0, `bar ${pageBar}px`);
  } finally {
    await context.close();
  }
}

// --- run -------------------------------------------------------------------
try {
  await stat(join(outDir, "index.html"));
} catch {
  console.error("out/ is missing. Run `pnpm build` first.");
  process.exit(2);
}

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const executablePath = process.env.EVAL_CHROMIUM ?? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch(executablePath ? { executablePath, args: ["--no-sandbox"] } : {});
try {
  await installFlow(browser, base);
  await header(browser, base);
  await scrollbars(browser, base);
} finally {
  await browser.close();
  server.close();
}

const passed = results.filter((r) => r.pass).length;
const score = passed / results.length;
console.log(`\nscore ${passed}/${results.length} = ${(score * 100).toFixed(1)}% (pass threshold ${PASS_THRESHOLD * 100}%)`);
process.exit(score >= PASS_THRESHOLD ? 0 : 1);
