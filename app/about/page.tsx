import type { Metadata } from "next"
import {
  ButtonLink,
  Card,
  CardGrid,
  DataTable,
  InlineLink,
  PageHeader,
  PageShell,
  Prose,
  Section,
} from "@/components/content-page"
import { LATEST_VERSION, REPO_URL, WEBSITE_REPO_URL } from "@/lib/wizard"

export const metadata: Metadata = {
  title: "About",
  description:
    "Why Wizard exists, the principles it is built on, who maintains it and how the project is run. Open source under the BSD 3-Clause license.",
  alternates: { canonical: "/about" },
}

const ORG_URL = "https://github.com/Wizard-AIA"

const principles = [
  {
    title: "Run the code, don't claim the answer",
    body: "Every number in an answer should come from a program that actually ran against your data. If it did not, Wizard says so.",
  },
  {
    title: "Check the work before showing it",
    body: "Recompute the headline result a second way, flag figures no execution produced, and list the assumptions the code made.",
  },
  {
    title: "Local first, your choice after that",
    body: "Two small local models should be enough to be useful. Cloud models are welcome, behind a data mode you choose explicitly.",
  },
  {
    title: "Be honest about limits",
    body: "When a feature degrades, a platform cannot enforce a boundary or a model is too small, the product tells you instead of pretending.",
  },
]

const BIBTEX = `@software{saha_wizard,
  author  = {Saha, Aniket},
  title   = {Wizard: Local-First Autonomous Data Analysis Agent},
  url     = {https://github.com/Wizard-AIA/Wizard-w2},
  version = {${LATEST_VERSION}},
  license = {BSD-3-Clause}
}`

export default function AboutPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="About"
        title={
          <>
            Data analysis you can check,
            <br className="hidden sm:block" /> <span className="text-muted-foreground">built in the open.</span>
          </>
        }
        lead="Wizard is an open-source data analysis agent. It answers questions about your data by investigating them the way a careful analyst would: it runs real code, checks the result and shows its working. The code, the design decisions behind it and the way the project is run are all public."
      >
        <ButtonLink href="/features">See what it does</ButtonLink>
        <ButtonLink href={REPO_URL} variant="secondary">
          View on GitHub
        </ButtonLink>
      </PageHeader>

      <Section id="mission" eyebrow="Why it exists" title="An analyst, not an autocomplete">
        <Prose>
          <p>
            Most real questions about data take several steps, and the important ones only show up once you look: a join
            key with duplicates, a date column in two formats, a metric defined three ways in three tables. An assistant
            that writes one query and reports whatever comes back will get those wrong, confidently.
          </p>
          <p>
            Wizard is built around an investigation loop instead. A manager model decides what to do next from the real
            output of the last step, a worker model writes the Python, and the result is checked before it is explained.
            It runs on your own machine by default, with the models you choose, so you can use it on data you would never
            paste into a chat window.
          </p>
        </Prose>
      </Section>

      <Section id="principles" eyebrow="Principles" title="What the project will not trade away">
        <CardGrid>
          {principles.map((p) => (
            <Card key={p.title} title={p.title}>
              <p>{p.body}</p>
            </Card>
          ))}
        </CardGrid>
      </Section>

      <Section id="glance" eyebrow="At a glance" title="The project">
        <DataTable
          caption="Project facts"
          headers={["", ""]}
          rows={[
            ["Current release", <span key="v">v{LATEST_VERSION} · <InlineLink href="/changelog">changelog</InlineLink></span>],
            ["License", "BSD 3-Clause"],
            ["Runs on", "macOS (Apple Silicon and Intel), Windows 10/11 (x86-64), Linux (x86-64 and ARM64), or Docker on any of them"],
            ["Built with", "Python and FastAPI (agent and API), Next.js (workspace), Go (the wizard CLI)"],
            ["Model providers", "Ollama, LM Studio, Anthropic, OpenAI, Gemini, any OpenAI-compatible gateway"],
            ["Testing", "Over 1,900 backend tests and 35 GitHub Actions workflows, including fuzzing and mutation testing"],
            ["Lead maintainer", <InlineLink key="m" href="https://github.com/Aniket-a14">Aniket Saha</InlineLink>],
          ]}
        />
      </Section>

      <Section id="repositories" eyebrow="Repositories" title="Where everything lives">
        <CardGrid columns={3}>
          <Card title="Wizard-w2" meta="The product" href={REPO_URL}>
            <p>The agent, the API, the browser workspace, the CLI and the installers.</p>
          </Card>
          <Card title="homebrew-wizard" meta="Homebrew tap" href={`${ORG_URL}/homebrew-wizard`}>
            <p>The formula behind <code className="font-mono text-foreground">brew install Wizard-AIA/wizard/wizard</code>.</p>
          </Card>
          <Card title="skills" meta="Skill registry" href={`${ORG_URL}/skills`}>
            <p>Shared SKILL.md files that teach Wizard reusable analysis patterns.</p>
          </Card>
          <Card title="awesome-wizard" meta="Community list" href={`${ORG_URL}/awesome-wizard`}>
            <p>A curated list of resources, skills and projects around Wizard.</p>
          </Card>
          <Card title="website" meta="This site" href={WEBSITE_REPO_URL}>
            <p>This website and its documentation. Every docs page has an edit link back to it.</p>
          </Card>
          <Card title="Wizard-AIA" meta="Organization" href={ORG_URL}>
            <p>The GitHub organization that holds all of the above.</p>
          </Card>
        </CardGrid>
      </Section>

      <Section id="governance" eyebrow="Governance" title="How decisions are made">
        <Prose>
          <p>
            Wizard has one lead maintainer today. Day-to-day changes are decided in pull request review. Architectural
            decisions, meaning anything that touches the investigation loop, the sandbox, the permission model or data-mode
            enforcement, are made by the lead maintainer with the reasoning written down in the thread. New maintainers
            come from people who consistently send well-tested pull requests and review others'.
          </p>
          <p>
            <InlineLink href={`${REPO_URL}/blob/master/GOVERNANCE.md`}>GOVERNANCE.md</InlineLink> ·{" "}
            <InlineLink href={`${REPO_URL}/blob/master/MAINTAINERS.md`}>MAINTAINERS.md</InlineLink>
          </p>
        </Prose>
      </Section>

      <Section id="license" eyebrow="Open source" title="Free to use, modify and ship">
        <Prose>
          <p>
            Wizard is released under the <strong>BSD 3-Clause license</strong>. You can use it, change it and include it
            in a commercial product without asking or paying. Keep the copyright notice and disclaimer, and do not use the
            project's name to endorse a derivative without permission. It comes with no warranty.
          </p>
          <p>
            <InlineLink href={`${REPO_URL}/blob/master/LICENSE`}>Read the full license</InlineLink>
          </p>
        </Prose>
      </Section>

      <Section id="contributing" eyebrow="Contributing" title="Help build it">
        <Prose>
          <p>
            Fork, branch and open a pull request against <code>master</code>. Commits follow Conventional Commits, and CI
            enforces it. Changes to anything that runs generated code (the sandbox, the code guard, session handling) need
            tests that show the boundary still holds, not only that the happy path works. Documentation fixes are welcome
            too: every docs page has an edit link.
          </p>
          <p>
            <InlineLink href={`${REPO_URL}/blob/master/CONTRIBUTING.md`}>Read the contributing guide</InlineLink>
          </p>
        </Prose>
      </Section>

      <Section id="security" eyebrow="Security" title="Report vulnerabilities privately">
        <Prose>
          <p>
            The sandbox boundary is the project's most sensitive surface. If you find a way through it, or any other
            vulnerability, please do not open a public issue. Open a{" "}
            <InlineLink href={`${REPO_URL}/security/advisories/new`}>private security advisory</InlineLink> so a fix can
            ship before the details are public. More on the <InlineLink href="/security">security page</InlineLink>.
          </p>
        </Prose>
      </Section>

      <Section id="code-of-conduct" eyebrow="Community" title="Community standards">
        <Prose>
          <p>
            Be someone people want to work with. Disagreements about code and design are normal and welcome; personal
            attacks, harassment and bad-faith argument are not. The code of conduct is adapted from the Contributor
            Covenant and applies to everyone, maintainers included.
          </p>
          <p>
            <InlineLink href={`${REPO_URL}/blob/master/CODE_OF_CONDUCT.md`}>Read the code of conduct</InlineLink>
          </p>
        </Prose>
      </Section>

      <Section id="cite" eyebrow="Research" title="Citing Wizard">
        <Prose>
          <p>
            If Wizard helps your research, please cite it. The repository's{" "}
            <InlineLink href={`${REPO_URL}/blob/master/CITATION.cff`}>CITATION.cff</InlineLink> powers GitHub's{" "}
            <em>Cite this repository</em> button. A BibTeX entry:
          </p>
        </Prose>
        <pre className="mt-4 max-w-2xl overflow-x-auto border border-border bg-black px-4 py-3 font-mono text-xs sm:text-sm text-white/90">
          {BIBTEX}
        </pre>
      </Section>

      <Section id="contact" eyebrow="Contact" title="Get in touch">
        <Prose>
          <p>
            Questions, bugs and feature ideas go to <InlineLink href={`${REPO_URL}/issues`}>GitHub issues</InlineLink>.
            Security reports go through a private advisory. Everything else about the project is on{" "}
            <InlineLink href={ORG_URL}>GitHub</InlineLink>.
          </p>
        </Prose>
      </Section>
    </PageShell>
  )
}
