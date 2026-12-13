"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Github, Menu, X } from "lucide-react";
import { CLOUD_APP_URL } from "@/lib/cloud-url";
import { MOBILE_SECONDARY_NAV, PRIMARY_NAV } from "@/lib/site";
import { REPO_URL } from "@/lib/wizard";

// A link counts as the current page for its own path and anything under it.
function isCurrent(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navigation() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu when the page changes.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  // While the menu is open: no page scrolling behind it, and Escape closes it.
  useEffect(() => {
    if (!isMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      {/* Dims the page behind the open menu; a tap on it closes the menu. */}
      <div
        aria-hidden="true"
        onClick={() => setIsMenuOpen(false)}
        className={`fixed inset-0 -z-10 bg-black/60 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden ${
          isMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <nav
        aria-label="Main"
        className={`relative mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 rounded-2xl border pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-300 sm:pl-5 ${
          isScrolled || isMenuOpen
            ? "border-white/[0.12] bg-black/80 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            : "border-white/[0.07] bg-black/30 backdrop-blur-md"
        }`}
      >
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Wizard home">
          <span className="font-display text-xl tracking-tight text-white sm:text-[22px]">Wizard</span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#eca8d6]" />
        </Link>

        {/* Page links, laptop and up */}
        <ul className="hidden items-center gap-0.5 lg:flex">
          {PRIMARY_NAV.map((link) => {
            const current = isCurrent(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                    current ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Wizard on GitHub"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white lg:inline-flex"
          >
            <Github className="h-[18px] w-[18px]" />
          </a>
          <a
            href={CLOUD_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-sm text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white lg:inline-flex"
          >
            Try online
            <ArrowUpRight className="h-3.5 w-3.5 text-white/45" />
          </a>
          <Link
            href="/download"
            className="hidden h-9 items-center whitespace-nowrap rounded-full bg-white px-4 text-sm font-medium text-black transition-colors hover:bg-white/90 sm:inline-flex"
          >
            Download
          </Link>
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="site-menu"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 lg:hidden"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Menu panel below laptop width. It drops down under the bar, so the bar and its close button stay where they are. */}
      <div
        id="site-menu"
        className={`relative mx-auto mt-2 max-h-[calc(100dvh-5.5rem)] max-w-[1200px] overflow-y-auto rounded-2xl border border-white/[0.12] bg-black/90 backdrop-blur-xl transition-[opacity,transform] duration-200 lg:hidden ${
          isMenuOpen ? "translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-white/35">Product</p>
            <ul className="flex flex-col">
              {PRIMARY_NAV.map((link) => {
                const current = isCurrent(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={current ? "page" : undefined}
                      onClick={() => setIsMenuOpen(false)}
                      className={`flex items-center justify-between rounded-lg px-2 py-2.5 font-display text-xl transition-colors ${
                        current ? "text-white" : "text-white/75 hover:text-white"
                      }`}
                    >
                      {link.name}
                      {current ? <span className="h-1.5 w-1.5 rounded-full bg-[#eca8d6]" /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-white/35">Resources</p>
            <ul className="flex flex-col">
              {MOBILE_SECONDARY_NAV.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                    onClick={() => setIsMenuOpen(false)}
                    className="block rounded-lg px-2 py-2 text-base text-white/65 transition-colors hover:text-white"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg px-2 py-2 text-base text-white/65 transition-colors hover:text-white"
                >
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-white/10 p-5 sm:flex-row sm:p-6">
          <Link
            href="/download"
            onClick={() => setIsMenuOpen(false)}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-white sm:flex-1 text-sm font-semibold text-black transition-colors hover:bg-white/90"
          >
            Download Wizard
          </Link>
          <a
            href={CLOUD_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border sm:flex-1 border-white/15 bg-white/[0.04] text-sm text-white transition-colors hover:bg-white/10"
          >
            Try online
            <ArrowUpRight className="h-4 w-4 text-white/50" />
          </a>
        </div>
      </div>
    </header>
  );
}
