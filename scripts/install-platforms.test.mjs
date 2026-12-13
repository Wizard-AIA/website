// macOS, Windows, Linux and Docker get the same treatment everywhere the site
// shows an install command. These read the source directly, with nothing built.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { osFromHint } from "../lib/visitor-os.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

const wizard = read("lib/wizard.ts");
const mainBlock = wizard.slice(wizard.indexOf("export const INSTALL_TABS"), wizard.indexOf("export const ALL_INSTALL_TABS"));
const tabs = [...mainBlock.matchAll(/\{ id: "([^"]+)", label: "([^"]+)",(?: os: "([^"]+)",)? command: ([^,]+), next: /g)].map((m) => ({
  id: m[1],
  label: m[2],
  os: m[3],
  command: m[4],
}));

test("the main install tabs are macOS, Windows, Linux and Docker, each with a next step", () => {
  assert.deepEqual(tabs.map((t) => t.label), ["macOS", "Windows", "Linux", "Docker"]);
  assert.deepEqual(tabs.map((t) => t.os), ["mac", "windows", "linux", undefined]);
});

test("the landing page, /download and /cli all use the shared tabs, not their own commands", () => {
  assert.match(read("components/landing/hero-section.tsx"), /tabs=\{INSTALL_TABS\}/);
  assert.match(read("app/cli/page.tsx"), /tabs=\{INSTALL_TABS\}/);
  assert.match(read("app/download/page.tsx"), /tabs=\{ALL_INSTALL_TABS\}/);
  for (const page of ["components/landing/hero-section.tsx", "app/cli/page.tsx", "app/download/page.tsx"]) {
    assert.doesNotMatch(read(page), /brew install|install\.ps1|install\.sh/, `${page} hardcodes an install command`);
  }
});

test("the installation doc lists the same commands", () => {
  const doc = read("content/docs/getting-started/installation.md");
  for (const cmd of ["brew install Wizard-AIA/wizard/wizard", "irm https://wizardw2.vercel.app/install.ps1 | iex", "curl -fsSL https://wizardw2.vercel.app/install.sh | sh", "docker compose up --build -d"]) {
    assert.ok(wizard.includes(cmd), `lib/wizard.ts is missing ${cmd}`);
    assert.ok(doc.includes(cmd), `installation.md is missing ${cmd}`);
  }
});

test("the visitor's operating system picks the first tab", () => {
  assert.equal(osFromHint("macOS MacIntel Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"), "mac");
  assert.equal(osFromHint("Windows Win32 Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "windows");
  assert.equal(osFromHint("Linux Linux x86_64 Mozilla/5.0 (X11; Linux x86_64)"), "linux");
  assert.equal(osFromHint("Chrome OS Linux x86_64 Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)"), "linux");
  assert.equal(osFromHint("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), null);
  assert.equal(osFromHint("Android Linux armv8l Mozilla/5.0 (Linux; Android 14)"), null);
  assert.equal(osFromHint("Darwin/23.0.0"), null);
  assert.equal(osFromHint(""), null);
});
