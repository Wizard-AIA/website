// One list of the site's own pages. The header, the footer and the sitemap all
// read from here, so a page cannot be linked from one place and missing from
// another. scripts/site-pages.test.mjs checks that every internal href below
// resolves to a real route under app/.

import { REPO_URL } from "./wizard"

export const SITE_URL = "https://wizardw2.vercel.app"

export interface SiteLink {
  name: string
  href: string
  description?: string
}

// Primary header navigation. Kept short on purpose: the footer carries the rest.
// Docs, the web app and Download sit on the right of the header, so they are
// not repeated here.
export const PRIMARY_NAV: SiteLink[] = [
  { name: "Features", href: "/features" },
  { name: "Security", href: "/security" },
  { name: "Providers", href: "/providers" },
  { name: "Cloud", href: "/cloud" },
  { name: "About", href: "/about" },
]

// Secondary links shown in the mobile menu under the primary ones.
export const MOBILE_SECONDARY_NAV: SiteLink[] = [
  { name: "Documentation", href: "/docs" },
  { name: "CLI reference", href: "/cli" },
  { name: "Changelog", href: "/changelog" },
  { name: "FAQ", href: "/faq" },
]

export const FOOTER_COLUMNS: { title: string; links: SiteLink[] }[] = [
  {
    title: "Product",
    links: [
      { name: "Features", href: "/features" },
      { name: "Security", href: "/security" },
      { name: "Models & providers", href: "/providers" },
      { name: "Cloud Mode", href: "/cloud" },
      { name: "Download", href: "/download" },
      { name: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Resources",
    links: [
      { name: "Documentation", href: "/docs" },
      { name: "Quickstart", href: "/docs/getting-started/quickstart" },
      { name: "CLI reference", href: "/cli" },
      { name: "FAQ", href: "/faq" },
      { name: "Awesome Wizard", href: "https://github.com/Wizard-AIA/awesome-wizard" },
    ],
  },
  {
    title: "Project",
    links: [
      { name: "About", href: "/about" },
      { name: "GitHub", href: REPO_URL },
      { name: "Contributing", href: `${REPO_URL}/blob/master/CONTRIBUTING.md` },
      { name: "Governance", href: `${REPO_URL}/blob/master/GOVERNANCE.md` },
      { name: "Cite Wizard", href: "/about#cite" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy", href: "/privacy" },
      { name: "License (BSD-3-Clause)", href: `${REPO_URL}/blob/master/LICENSE` },
      { name: "Security policy", href: `${REPO_URL}/blob/master/SECURITY.md` },
      { name: "Code of conduct", href: `${REPO_URL}/blob/master/CODE_OF_CONDUCT.md` },
    ],
  },
]

// Every top-level page the site serves, for the sitemap.
export const STATIC_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
  { path: "", priority: 1.0, changeFrequency: "weekly" },
  { path: "/features", priority: 0.9, changeFrequency: "monthly" },
  { path: "/security", priority: 0.9, changeFrequency: "monthly" },
  { path: "/providers", priority: 0.8, changeFrequency: "monthly" },
  { path: "/cloud", priority: 0.8, changeFrequency: "monthly" },
  { path: "/download", priority: 0.9, changeFrequency: "weekly" },
  { path: "/docs", priority: 0.9, changeFrequency: "weekly" },
  { path: "/cli", priority: 0.8, changeFrequency: "weekly" },
  { path: "/changelog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
]

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href)
}
