import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import net from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const nextCli = join(root, "node_modules", "next", "dist", "bin", "next");
const PASS_THRESHOLD = 1;
const platforms = [
  {
    name: "macOS",
    id: "macos",
    platform: "MacIntel",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
  },
  {
    name: "Windows",
    id: "windows",
    platform: "Win32",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
  },
  {
    name: "Linux",
    id: "linux",
    platform: "Linux x86_64",
    userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
  },
  {
    name: "unsupported/mobile",
    id: "macos",
    platform: "Linux armv8l",
    userAgent: "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
  },
];
const installTabs = [
  { label: "macOS", id: "macos", command: "brew install Wizard-AIA/wizard/wizard", next: "Then run wizard init, then wizard start." },
  { label: "Windows", id: "windows", command: "irm https://wizardw2.vercel.app/install.ps1 | iex", next: "Open a new PowerShell window. Then run wizard init, then wizard start." },
  { label: "Linux", id: "linux", command: "curl -fsSL https://wizardw2.vercel.app/install.sh | sh", next: "Open a new terminal. Then run wizard init, then wizard start." },
  { label: "Docker", id: "docker", command: "git clone https://github.com/Wizard-AIA/Wizard-w2.git && cd Wizard-w2 && docker compose up --build -d", next: "Then open http://localhost:3000. Works on any system with Docker." },
];
const downloadTabs = [
  ...installTabs,
  { label: "Windows (Scoop)", id: "scoop", command: "scoop install https://github.com/Wizard-AIA/Wizard-w2/releases/latest/download/wizard.json", next: "Then run wizard init, then wizard start." },
  { label: "macOS (no Homebrew)", id: "script-mac", command: "curl -fsSL https://wizardw2.vercel.app/install.sh | sh", next: "Open a new terminal. Then run wizard init, then wizard start." },
  { label: "Linux (Homebrew)", id: "brew-linux", command: "brew install Wizard-AIA/wizard/wizard", next: "Then run wizard init, then wizard start." },
];
const routes = [
  { path: "/", tabs: installTabs },
  { path: "/cli", tabs: installTabs },
  { path: "/download", tabs: downloadTabs },
];

async function unusedPort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitForServer(server, url, output) {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Next.js exited early:\n${output()}`);
    const response = await globalThis.fetch(url).catch(() => null);
    if (response?.ok) return;
    await new Promise((resolve) => globalThis.setTimeout(resolve, 500));
  }
  throw new Error(`Next.js did not become ready:\n${output()}`);
}

async function assertRenderedTab(page, tab) {
  const button = page.getByRole("button", { name: tab.label, exact: true });
  await button.waitFor({ state: "visible" });
  await button.click();
  await page.waitForFunction(
    (label) => [...globalThis.document.querySelectorAll("button")].some(
      (candidate) => candidate.textContent?.trim() === label && candidate.getAttribute("aria-pressed") === "true",
    ),
    tab.label,
  );
  await page.getByText(tab.command, { exact: true }).waitFor({ state: "visible" });
  await page.getByText(tab.next, { exact: true }).waitFor({ state: "visible" });
}

function findChromiumExecutable() {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    chromium.executablePath(),
  ].filter(Boolean);
  return candidates.find(existsSync);
}

function installChromium() {
  const result = spawnSync(
    process.execPath,
    [join(root, "node_modules", "playwright", "cli.js"), "install", "chromium"],
    { cwd: root, stdio: "inherit" },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error("Playwright could not install Chromium.");
  const executablePath = chromium.executablePath();
  if (!existsSync(executablePath)) throw new Error("Playwright installed Chromium but its executable is missing.");
  return executablePath;
}

async function run() {
  if (!existsSync(nextCli)) throw new Error("Install project dependencies before running this evaluation.");

  const port = await unusedPort();
  const serverOutput = [];
  const server = spawn(
    process.execPath,
    [nextCli, "dev", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      cwd: root,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  const capture = (chunk) => {
    serverOutput.push(chunk.toString());
    if (serverOutput.join("").length > 12_000) serverOutput.splice(0, serverOutput.length - 1);
  };
  server.stdout.on("data", capture);
  server.stderr.on("data", capture);
  const output = () => serverOutput.join("").slice(-12_000);
  let browser;
  let passed = 0;
  let total = 0;

  try {
    const baseUrl = `http://127.0.0.1:${port}`;
    await waitForServer(server, baseUrl, output);
    const executablePath = findChromiumExecutable() ?? installChromium();
    browser = await chromium.launch({
      headless: true,
      executablePath,
    });

    for (const route of routes) {
      for (const platform of platforms) {
        total += 1;
        const context = await browser.newContext({ userAgent: platform.userAgent });
        try {
          await context.addInitScript(
            (platformHint) => Object.defineProperty(globalThis.navigator, "platform", { get: () => platformHint }),
            platform.platform,
          );
          const page = await context.newPage();
          await page.goto(`${baseUrl}${route.path}`, { waitUntil: "domcontentloaded" });

          const defaultTab = route.tabs.find((tab) => tab.id === platform.id);
          assert.ok(defaultTab, `${route.path} has no install tab for ${platform.name}`);
          await page.waitForFunction(
            (label) => [...globalThis.document.querySelectorAll("button")].some(
              (candidate) => candidate.textContent?.trim() === label && candidate.getAttribute("aria-pressed") === "true",
            ),
            defaultTab.label,
          );
          await page.getByText(defaultTab.command, { exact: true }).waitFor({ state: "visible" });

          for (const tab of route.tabs) await assertRenderedTab(page, tab);

          passed += 1;
          console.log(`PASS ${route.path || "/"} for ${platform.name}: correct default and ${route.tabs.length} rendered install options`);
        } catch (error) {
          console.error(`FAIL ${route.path || "/"} for ${platform.name}: ${error.message}`);
        } finally {
          await context.close();
        }
      }
    }

    const score = total === 0 ? 0 : passed / total;
    console.log(`Install-flow evaluation: ${passed}/${total} flows passed (${(score * 100).toFixed(0)}%). Pass threshold: ${(PASS_THRESHOLD * 100).toFixed(0)}%.`);
    if (score < PASS_THRESHOLD) process.exitCode = 1;
  } finally {
    await browser?.close();
    if (server.exitCode === null) {
      server.kill("SIGTERM");
      await new Promise((resolve) => {
        server.once("exit", resolve);
        globalThis.setTimeout(() => {
          if (server.exitCode === null) server.kill("SIGKILL");
          resolve();
        }, 5_000).unref();
      });
    }
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
