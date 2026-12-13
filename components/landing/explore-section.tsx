import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Reveal } from "@/components/reveal"

// Replaces the old "testimonials" carousel, which quoted the project's own
// README back as if it were customer feedback. This section sends visitors to
// the pages that answer the questions they arrive with.
const destinations = [
  {
    title: "Features",
    body: "The investigation loop, the checks on every answer, and the two dials that control effort and interruptions.",
    href: "/features",
  },
  {
    title: "Security",
    body: "How generated code is contained on each platform, what cannot be enforced, and a self-test you can run.",
    href: "/security",
  },
  {
    title: "Models & providers",
    body: "Ollama, LM Studio, Anthropic, OpenAI, Gemini or your own gateway, chosen per role.",
    href: "/providers",
  },
  {
    title: "Cloud Mode",
    body: "Try a hosted demo in the browser before installing anything.",
    href: "/cloud",
  },
  {
    title: "Documentation",
    body: "Installation, concepts, task guides and the full configuration reference.",
    href: "/docs",
  },
  {
    title: "About the project",
    body: "Why Wizard exists, who maintains it and how decisions are made.",
    href: "/about",
  },
]

export function ExploreSection() {
  return (
    <section id="explore" className="relative py-24 lg:py-32">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <Reveal className="mb-12 lg:mb-16">
          <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
            <span className="w-12 h-px bg-foreground/30" />
            Explore
          </span>
          <h2 className="text-4xl lg:text-6xl font-display tracking-tight">
            Go deeper.
          </h2>
        </Reveal>
        <div className="grid gap-px bg-border border border-border sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((d, i) => (
            <Reveal key={d.href} delay={i * 60} className="h-full">
              <Link href={d.href} className="group flex h-full flex-col bg-background p-8 hover:bg-foreground/[0.03] transition-colors">
                <h3 className="text-2xl font-display">{d.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed flex-1">{d.body}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm">
                  Read more
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
