// Gate tests for the site's own links. They read the source files directly, so
// they run in well under a second with nothing built and nothing installed.
//
// What they catch: a nav or footer entry pointing at a page that does not
// exist, a docs page listed in the sidebar with no Markdown file (or a file
// nobody can reach), and a link inside the docs or the pages that 404s.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

function walk(dir, ext) {
  const out = [];
  for (const name of readdirSync(join(root, dir))) {
    const rel = posix.join(dir, name);
    if (statSync(join(root, rel)).isDirectory()) out.push(...walk(rel, ext));
    else if (rel.endsWith(ext)) out.push(rel);
  }
  return out;
}

// Slugs listed in lib/docs-nav.ts, and the aliases that point at them.
const docsNav = read("lib/docs-nav.ts");
const navSlugs = [...docsNav.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const aliasBlock = docsNav.slice(docsNav.indexOf("DOC_ALIASES"), docsNav.indexOf("export function resolveDocSlug"));
const aliasSlugs = [...aliasBlock.matchAll(/"([^"]+)":\s*"([^"]+)"/g)].map((m) => ({ from: m[1], to: m[2] }));

const docFiles = walk("content/docs", ".md").map((f) => f.slice("content/docs/".length, -".md".length));

// Every route the app serves, as a URL path ("" for the home page).
const appRoutes = new Set(
  walk("app", "page.tsx")
    .map((f) => posix.dirname(relative("app", f).split("\\").join("/")))
    .map((d) => (d === "." ? "" : `/${d}`)),
);

function resolves(href) {
  const path = href.split("#")[0].split("?")[0].replace(/\/$/, "");
  if (path === "" || appRoutes.has(path)) return true;
  if (path.startsWith("/docs/")) {
    const slug = path.slice("/docs/".length);
    return navSlugs.includes(slug) || aliasSlugs.some((a) => a.from === slug);
  }
  // Files served from public/ and the redirects in vercel.json.
  if (existsSync(join(root, "public", path))) return true;
  const vercel = JSON.parse(read("vercel.json"));
  return (vercel.redirects ?? []).some((r) => r.source === path);
}

test("every docs sidebar entry has a Markdown file", () => {
  for (const slug of navSlugs) {
    assert.ok(docFiles.includes(slug), `lib/docs-nav.ts lists ${slug} but content/docs/${slug}.md does not exist`);
  }
});

test("every Markdown file under content/docs is in the sidebar", () => {
  for (const file of docFiles) {
    assert.ok(navSlugs.includes(file), `content/docs/${file}.md is not listed in lib/docs-nav.ts, so nobody can reach it`);
  }
});

test("every docs alias points at a real page", () => {
  for (const { from, to } of aliasSlugs) {
    assert.ok(navSlugs.includes(to), `alias ${from} points at ${to}, which is not in the sidebar`);
  }
});

test("no sidebar slug is listed twice", () => {
  assert.equal(new Set(navSlugs).size, navSlugs.length);
});

test("every relative link inside the docs resolves to a docs page", () => {
  for (const slug of docFiles) {
    const body = read(`content/docs/${slug}.md`);
    for (const [, target] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^([a-z]+:)?\/\//i.test(target) || target.startsWith("#") || target.startsWith("mailto:")) continue;
      if (target.startsWith("/")) {
        assert.ok(resolves(target), `content/docs/${slug}.md links to ${target}, which is not a page on this site`);
        continue;
      }
      if (!target.includes(".md")) continue;
      const resolved = posix.normalize(posix.join(posix.dirname(slug), target.split("#")[0])).replace(/\.md$/, "");
      assert.ok(docFiles.includes(resolved), `content/docs/${slug}.md links to ${target}, which resolves to missing ${resolved}.md`);
    }
  }
});

test("every internal link in the header, footer and sitemap resolves", () => {
  const site = read("lib/site.ts");
  const hrefs = [...site.matchAll(/href:\s*"(\/[^"]*)"/g)].map((m) => m[1]);
  const paths = [...site.matchAll(/path:\s*"([^"]*)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length > 10, "expected to find the site's nav links");
  for (const href of [...hrefs, ...paths]) {
    assert.ok(resolves(href), `lib/site.ts links to ${href || "/"}, which is not a page on this site`);
  }
});

test("every page the app serves is in the sitemap", () => {
  const site = read("lib/site.ts");
  const paths = new Set([...site.matchAll(/path:\s*"([^"]*)"/g)].map((m) => m[1]));
  for (const route of appRoutes) {
    if (route.startsWith("/docs/")) continue; // generated from the docs sidebar
    assert.ok(paths.has(route), `${route || "/"} is a page but is missing from STATIC_PAGES in lib/site.ts`);
  }
});

test("every internal href written in app/ and components/ resolves", () => {
  const files = [...walk("app", ".tsx"), ...walk("components", ".tsx")];
  for (const file of files) {
    const src = read(file);
    for (const [, href] of src.matchAll(/href[=:]\s*\{?\s*["'`](\/[^"'`$]*)["'`]/g)) {
      assert.ok(resolves(href), `${file} links to ${href}, which is not a page on this site`);
    }
    for (const [, href] of src.matchAll(/href:\s*["'](\/[^"']*)["']/g)) {
      assert.ok(resolves(href), `${file} links to ${href}, which is not a page on this site`);
    }
  }
});
