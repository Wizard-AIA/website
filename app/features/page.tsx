import type { Metadata } from "next"
import {
  ButtonLink,
  Callout,
  Card,
  CardGrid,
  DataTable,
  InlineLink,
  NextSteps,
  PageHeader,
  PageShell,
  Prose,
  Section,
} from "@/components/content-page"

export const metadata: Metadata = {
  title: "Features",
  description:
    "What Wizard does: a manager and worker model investigate your data, run real Python, flag unsupported figures, list the assumptions the code made and, with a large enough manager, check the answer a second way.",
  alternates: { canonical: "/features" },
}

const loopSteps = [
  {
    title: "Plan from what is there",
    body: "The manager model reads the schema, sample rows and any reference documents you attached, and decides the first move.",
  },
  {
    title: "Write and run the code",
    body: "The worker model writes Python. It is screened by a static code guard, then run in a sandboxed process with the session's tables already loaded.",
  },
  {
    title: "Read the real output",
    body: "The manager sees what the code actually printed, not what it was expected to print, and chooses the next step: look closer, compute something else, consult a document, revise the plan or answer.",
  },
  {
    title: "Repair what breaks",
    body: "A failed step is sent back with its traceback. Repairs that work are kept as examples so the same mistake costs less next time.",
  },
  {
    title: "Check the answer",
    body: "Figures that appear in no execution output are flagged and the assumptions the code made are listed. With a manager model larger than 4B parameters, the headline result is also recomputed by a different route.",
  },
]

export default function FeaturesPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Features"
        title={
          <>
            An analyst that runs the code
            <br className="hidden sm:block" /> <span className="text-muted-foreground">and checks its own work.</span>
          </>
        }
        lead="Wizard answers questions about your data by investigating them: it looks, computes, revises its approach when the data disagrees, and then checks the result before it explains it. Every step streams to your browser as it happens."
      >
        <ButtonLink href="/download">Install Wizard</ButtonLink>
        <ButtonLink href="/docs/getting-started/quickstart" variant="secondary">
          Read the quickstart
        </ButtonLink>
      </PageHeader>

      <Section
        id="investigation"
        eyebrow="01 · Investigation"
        title="A loop, not a fixed plan"
        intro="Real questions are rarely one step. A join key turns out to be dirty, or “active customer” means three different things in three tables, and you only find out once you look. Wizard is built around that."
      >
        <ol className="border border-border divide-y divide-border">
          {loopSteps.map((step, i) => (
            <li key={step.title} className="grid sm:grid-cols-[4rem_1fr] gap-2 sm:gap-6 p-6 sm:p-8">
              <span className="font-mono text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-lg font-display">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-2xl">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted-foreground max-w-2xl leading-relaxed">
          The loop repeats until it has an answer or reaches its budget. A turn that hits its time limit stops
          exploring and answers from what it has, and says so.
        </p>
      </Section>

      <Section
        id="trust"
        eyebrow="02 · Trust"
        title="Answers you can check"
        intro="A model claiming a number is not the same as a program computing it. The grounding check and the assumptions list run on every answer. Second-route verification runs when the manager model is larger than 4B parameters."
      >
        <CardGrid>
          <Card title="Second-route verification" meta="AGENT_VERIFY">
            <p>The headline figure is recomputed a different way. The result is shown as verified or as a mismatch, so a plausible but wrong number does not pass unnoticed. It needs a manager model larger than 4B parameters and is skipped in Fast depth.</p>
          </Card>
          <Card title="Grounding check" meta="AGENT_GROUNDING_CHECK">
            <p>Any figure in the written answer that appears in no execution output is flagged, not quietly presented as fact.</p>
          </Card>
          <Card title="Assumptions, read from the code" meta="Answer panel">
            <p>Dropped nulls, inner joins, top-N cuts and similar choices are read back out of the code that actually ran, not from the model's description of it.</p>
          </Card>
          <Card title="Honest degradation" meta="Everywhere">
            <p>No embedding model? Retrieval falls back to keyword matching and says so. Model unreachable? You get a clear message instead of a hang.</p>
          </Card>
        </CardGrid>
      </Section>

      <Section
        id="control"
        eyebrow="03 · Control"
        title="Two dials: how hard it works, and how often it asks"
        intro="Depth and permissions are separate on purpose. The same question run Deep with Auto approve, or Fast with Ask always, should reach the same quality of answer and differ only in effort and interruptions."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <DataTable
            caption="Depth settings"
            headers={["Depth", "What it does"]}
            rows={[
              ["Auto", "Wizard decides how deep to go. Greetings and quick questions are answered directly."],
              ["Fast", "One shot: no planning and no verification pass."],
              ["Deep", "Always investigates analysis questions, and verifies them when the manager is larger than 4B parameters."],
            ]}
          />
          <DataTable
            caption="Permission profiles"
            headers={["Permissions", "What it does"]}
            rows={[
              ["Ask always", "Stops for consent before installing anything, reaching the network or writing outside its workspace."],
              ["Auto approve", "Acts without asking. Writing to an external database is never covered by this."],
              ["Custom", "You decide per category on the Settings page."],
            ]}
          />
        </div>
        <p className="mt-6 text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Set <code className="font-mono text-foreground">AGENT_REQUIRE_APPROVAL=True</code> to approve every plan before it runs. See{" "}
          <InlineLink href="/docs/concepts/permissions-and-consent">Permissions &amp; consent</InlineLink>.
        </p>
      </Section>

      <Section
        id="data"
        eyebrow="04 · Your data"
        title="Files, databases and the documents that explain them"
      >
        <CardGrid columns={3}>
          <Card title="Files" meta="Upload">
            <p>CSV and TSV, Excel (.xlsx, .xls, .xlsm), JSON and NDJSON, Parquet and Feather. Encodings and delimiters are detected. Each table is available to the code by name.</p>
          </Card>
          <Card title="Connections" meta="Connectors">
            <p>SQL databases, S3-compatible object storage (Amazon S3, MinIO, Cloudflare R2) and MongoDB. Credentials are stored by reference and never written into exported code.</p>
          </Card>
          <Card title="Reference documents" meta="Context">
            <p>Attach PDF, Word (.docx), Markdown, plain text, reStructuredText or HTML. When a question turns on what a column or a business rule means, Wizard looks it up mid-investigation.</p>
          </Card>
        </CardGrid>
        <p className="mt-6 text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Document retrieval combines semantic search with word-overlap matching, and falls back to keyword matching
          when no embedding model is installed. Details in <InlineLink href="/docs/concepts/connectors">Connectors &amp; data</InlineLink>.
        </p>
      </Section>

      <Section
        id="hardware"
        eyebrow="05 · Your machine"
        title="It sizes itself to the hardware it runs on"
      >
        <Prose>
          <p>
            Thread counts, sandbox memory and the session cap are measured from your CPU and RAM at boot rather than
            assumed. The investigation budget follows the model: <code>AGENT_TIER=auto</code> works it out from the model
            itself, or you can pin <code>compact</code>, <code>balanced</code> or <code>full</code>.
          </p>
          <p>
            With a manager of 4B parameters or fewer, Wizard runs a shorter, deterministic loop: write the code, repair
            it if it fails, answer, with no verification pass. That is about three model calls per question instead of
            nine, which on a laptop is the difference between a minute and twenty. From around 7B the full investigation,
            including verification, earns its extra round trips. Choosing <strong>Deep</strong> with a small manager
            brings back its step-by-step decisions, but not verification.
          </p>
          <p>
            Wizard also checks whether the manager and worker models fit in memory together. If they do, both stay
            loaded. If they do not, each is released after it runs, which costs a reload per step but avoids the two
            models paging each other to disk.
          </p>
        </Prose>
      </Section>

      <Section id="reuse" eyebrow="06 · Reuse" title="Keep what worked">
        <CardGrid columns={3}>
          <Card title="Export a script or notebook" href="/docs/guides/exporting-an-analysis">
            <p>Any finished turn can be exported as a runnable Python script or Jupyter notebook built from the steps that actually ran.</p>
          </Card>
          <Card title="Skills" href="/docs/concepts/skills">
            <p>Reusable know-how as a plain SKILL.md file. Built-in, user and project layers, and skills can be installed from GitHub.</p>
          </Card>
          <Card title="The wizard CLI" href="/cli">
            <p>Install, start, stop, update and diagnose Wizard from the terminal. <code className="font-mono text-foreground">wizard doctor</code> prints a fix for anything that fails.</p>
          </Card>
        </CardGrid>
      </Section>

      <Section id="limits" eyebrow="07 · Limits" title="What Wizard is not">
        <Callout title="Read this before you rely on it">
          <p>
            Wizard is an open-source project with a single lead maintainer. It is not a managed service and comes with no
            warranty. Small local models make more mistakes than large ones, and verification reduces errors rather than
            ruling them out. Treat its answers the way you would treat a capable colleague's first draft: check the ones
            that matter.
          </p>
        </Callout>
      </Section>

      <NextSteps
        links={[
          { title: "Security model", body: "How generated code is contained, platform by platform.", href: "/security" },
          { title: "Models & providers", body: "Run fully local, mix local and cloud, or go cloud-only.", href: "/providers" },
          { title: "Quickstart", body: "Install, run your first question and read the result.", href: "/docs/getting-started/quickstart" },
        ]}
      />
    </PageShell>
  )
}
