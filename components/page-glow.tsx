// Soft coloured light behind a page's content, in the hero's colours, so the
// inner pages are not flat black. Pure CSS gradients: no images, no blur
// filters, nothing to load. The parent needs `relative isolate` so the layer
// sits behind the content but in front of the parent's own background.

const GLOWS = [
  // Top of the page, like the hero.
  { top: "-12rem", left: "-12%", size: "min(46rem, 95vw)", color: "#eca8d6", opacity: 0.2 },
  { top: "-8rem", right: "-14%", size: "min(42rem, 90vw)", color: "#a78bfa", opacity: 0.16 },
  // Further down, so long pages keep some light.
  { top: "28%", right: "-18%", size: "min(40rem, 90vw)", color: "#67e8f9", opacity: 0.08 },
  { top: "52%", left: "-18%", size: "min(42rem, 90vw)", color: "#eca8d6", opacity: 0.1 },
  { top: "78%", right: "-16%", size: "min(40rem, 90vw)", color: "#a78bfa", opacity: 0.1 },
] as const

export function PageGlow() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {GLOWS.map((g, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            top: g.top,
            left: "left" in g ? g.left : undefined,
            right: "right" in g ? g.right : undefined,
            width: g.size,
            height: g.size,
            opacity: g.opacity,
            background: `radial-gradient(closest-side, ${g.color}, transparent)`,
          }}
        />
      ))}
    </div>
  )
}
