// Building blocks for the site's long-form pages (Features, Security,
// Providers, Cloud, FAQ, About, Privacy). One set of components keeps every
// page on the same type scale, spacing and link style as the landing page.

import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Navigation } from "@/components/landing/navigation"
import { FooterSection } from "@/components/landing/footer-section"
import { Reveal } from "@/components/reveal"
import { PageGlow } from "@/components/page-glow"
import { isExternal } from "@/lib/site"

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative isolate min-h-screen overflow-x-hidden">
      <PageGlow />
      <Navigation />
      {children}
      <FooterSection />
    </main>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-3 text-xs sm:text-sm font-mono text-muted-foreground">
      <span className="w-6 sm:w-8 h-px bg-foreground/30" />
      {children}
    </span>
  )
}

export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string
  title: ReactNode
  lead: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-12 pt-32 sm:pt-40 pb-12 sm:pb-16">
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-6 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display tracking-tight leading-[1.02] max-w-4xl">
          {title}
        </h1>
        <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">{lead}</p>
        {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
      </Reveal>
    </header>
  )
}

export function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id?: string
  eyebrow?: string
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
}) {
  return (
    <section id={id} className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-12 py-12 sm:py-16 scroll-mt-24">
      <Reveal className="border-t border-border pt-10 sm:pt-12">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 className={`${eyebrow ? "mt-4" : ""} text-2xl sm:text-3xl md:text-4xl font-display tracking-tight max-w-3xl`}>
          {title}
        </h2>
        {intro ? <p className="mt-4 text-muted-foreground leading-relaxed max-w-2xl">{intro}</p> : null}
      </Reveal>
      {children ? <div className="mt-8 sm:mt-10">{children}</div> : null}
    </section>
  )
}

export function CardGrid({ children, columns = 2 }: { children: ReactNode; columns?: 2 | 3 }) {
  return (
    <div className={`grid gap-px bg-border border border-border ${columns === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
      {children}
    </div>
  )
}

export function Card({
  title,
  children,
  href,
  meta,
}: {
  title: string
  children: ReactNode
  href?: string
  meta?: string
}) {
  const body = (
    <>
      {meta ? <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{meta}</span> : null}
      <h3 className={`${meta ? "mt-3" : ""} text-lg sm:text-xl font-display`}>{title}</h3>
      <div className="mt-3 text-sm text-muted-foreground leading-relaxed space-y-3">{children}</div>
      {href ? (
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm text-foreground">
          Learn more
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      ) : null}
    </>
  )
  const className = "group block bg-background p-6 sm:p-8 h-full"
  if (!href) return <div className={className}>{body}</div>
  return isExternal(href) ? (
    <a href={href} target="_blank" rel="noreferrer" className={`${className} hover:bg-foreground/[0.03] transition-colors`}>
      {body}
    </a>
  ) : (
    <Link href={href} className={`${className} hover:bg-foreground/[0.03] transition-colors`}>
      {body}
    </Link>
  )
}

export function DataTable({ headers, rows, caption }: { headers: string[]; rows: ReactNode[][]; caption?: string }) {
  return (
    <div className="overflow-x-auto border border-border">
      <table className={`w-full text-left text-sm ${headers.length > 2 ? "min-w-[560px]" : ""}`}>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="bg-foreground/[0.03]">
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-border align-top">
              {row.map((cell, j) => (
                <td key={j} className={`px-4 py-3 leading-relaxed ${j === 0 ? "text-foreground" : "text-muted-foreground"}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="border-l-2 border-[#eca8d6] bg-[#eca8d6]/[0.05] px-5 py-4">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <div className="mt-1.5 text-sm text-muted-foreground leading-relaxed space-y-2">{children}</div>
    </aside>
  )
}

export function Prose({ children }: { children: ReactNode }) {
  return <div className="max-w-2xl text-muted-foreground leading-relaxed space-y-4 [&_strong]:text-foreground [&_strong]:font-medium [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-foreground">{children}</div>
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string
  children: ReactNode
  variant?: "primary" | "secondary"
}) {
  const base = "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors"
  const style =
    variant === "primary"
      ? "bg-foreground text-background hover:bg-foreground/90"
      : "border border-border text-foreground hover:bg-foreground/5"
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={`${base} ${style}`}>
        {children}
        <ArrowUpRight className="w-3.5 h-3.5" />
      </a>
    )
  }
  return (
    <Link href={href} className={`${base} ${style}`}>
      {children}
      <ArrowRight className="w-3.5 h-3.5" />
    </Link>
  )
}

export function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  const className = "text-foreground underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground transition-colors"
  return isExternal(href) ? (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}

export function NextSteps({ links }: { links: { title: string; body: string; href: string }[] }) {
  return (
    <Section eyebrow="Keep going" title="Where to next">
      <CardGrid columns={3}>
        {links.map((l) => (
          <Card key={l.href} title={l.title} href={l.href}>
            <p>{l.body}</p>
          </Card>
        ))}
      </CardGrid>
    </Section>
  )
}
