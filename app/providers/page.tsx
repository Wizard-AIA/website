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
import { CopyCommand } from "@/components/copy-command"

export const metadata: Metadata = {
  title: "Models & providers",
  description:
    "Run Wizard on local models with Ollama or LM Studio, on Anthropic, OpenAI or Gemini, or on any OpenAI-compatible gateway. Pick a different model and provider for each role.",
  alternates: { canonical: "/providers" },
}

export default function ProvidersPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Models & providers"
        title={
          <>
            Your models.
            <br className="hidden sm:block" /> <span className="text-muted-foreground">Local, cloud, or both.</span>
          </>
        }
        lead="Nothing in Wizard is tied to a particular model. It uses whatever your provider actually offers, and each role can run on a different model from a different provider."
      >
        <ButtonLink href="/download">Install Wizard</ButtonLink>
        <ButtonLink href="/docs/reference/configuration" variant="secondary">
          Configuration reference
        </ButtonLink>
      </PageHeader>

      <Section
        id="supported"
        eyebrow="Supported providers"
        title="Six ways to run the models"
      >
        <DataTable
          caption="Supported providers"
          headers={["Provider", "Runs", "API_PROVIDER value", "Needs"]}
          rows={[
            ["Ollama", "On your machine", "ollama", "Ollama installed and running"],
            ["LM Studio", "On your machine", "lmstudio", "LM Studio's local server started"],
            ["Anthropic", "Cloud", "anthropic", "An API key"],
            ["OpenAI", "Cloud", "openai", "An API key"],
            ["Google Gemini", "Cloud", "gemini", "An API key"],
            ["Custom gateway", "Wherever you point it", "custom_gateway", "Any OpenAI-compatible endpoint, such as vLLM or llama.cpp"],
          ]}
        />
        <p className="mt-6 text-sm text-muted-foreground max-w-2xl leading-relaxed">
          <code className="font-mono text-foreground">wizard init</code> lists the providers, asks for a key only when one is
          needed, checks it with the provider straight away and then offers the models that provider actually has, so
          you pick models from a list. A custom gateway is the one case where you type its URL.
        </p>
      </Section>

      <Section
        id="roles"
        eyebrow="Roles"
        title="Three roles, each with its own model"
        intro="The provider is stored per role, so you can keep the manager on Ollama and put only the worker on LM Studio or a cloud model, or the other way round."
      >
        <CardGrid columns={3}>
          <Card title="Manager" meta="MODEL_NAME">
            <p>Plans, decides the next step, reads results and writes the answer. Its size also sets how much investigation Wizard does.</p>
          </Card>
          <Card title="Worker" meta="WORKER_MODEL_NAME">
            <p>Writes the Python for each step and repairs it when it fails. Called once per step.</p>
          </Card>
          <Card title="Embeddings" meta="EMBEDDING_REMOTE_MODEL">
            <p>Indexes reference documents for retrieval. Optional: without one, matching falls back to keywords.</p>
          </Card>
        </CardGrid>
        <div className="mt-6">
          <Callout title="Do not put a reasoning model in the manager role">
            <p>
              Models that think out loud, such as <code className="font-mono text-foreground">deepseek-r1</code> or{" "}
              <code className="font-mono text-foreground">qwq</code>, spend hundreds to thousands of tokens before each
              manager call. Their thinking never reaches the answer, but you still wait for it. Use a plain instruct model
              as the manager; a reasoning model is fine as the worker.
            </p>
          </Callout>
        </div>
      </Section>

      <Section id="local" eyebrow="Fully local" title="Pick models for your machine">
        <Prose>
          <p>
            You do not need a terminal to get models: the <strong>Models</strong> page in Wizard installs them for you,
            with starter picks for each provider and progress shown in the page. If you prefer the command line, these
            are two good starting points. The manager's size decides how much Wizard does, so it matters more than the
            worker's.
          </p>
        </Prose>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm text-foreground">Full investigation with verification (16 GB of RAM or more)</p>
            <CopyCommand
              lines={[
                "ollama pull qwen2.5:7b            # manager: plain instruct model",
                "ollama pull qwen2.5-coder:7b      # worker: code model",
                "ollama pull embeddinggemma        # optional: embeddings",
              ]}
            />
          </div>
          <div>
            <p className="mb-3 text-sm text-foreground">Smaller machines (short loop, no verification pass)</p>
            <CopyCommand
              lines={[
                "ollama pull qwen2.5:3b            # manager: plain instruct model",
                "ollama pull qwen2.5-coder:7b      # worker: code model",
              ]}
            />
          </div>
        </div>
        <div className="mt-6">
          <Prose>
            <p>
              <strong>LM Studio</strong> works with no configuration on its default port. Start its server from the
              Developer tab. If Wizard's backend runs in Docker, also turn on <strong>Serve on Local Network</strong>,
              because LM Studio listens on loopback only by default.
            </p>
          </Prose>
        </div>
      </Section>

      <Section id="cloud" eyebrow="Cloud and hybrid" title="Bring a key, keep control of the data">
        <Prose>
          <p>
            A cloud provider needs only an API key. Which roles may use it is decided by your{" "}
            <InlineLink href="/docs/concepts/data-modes-and-privacy">data mode</InlineLink>: <code>local-only</code>{" "}
            refuses cloud models outright, <code>hybrid</code> lets you mix per role, and <code>cloud-only</code> uses
            cloud models for everything. Keys stay on your machine and are never printed back: a key passed to{" "}
            <code>wizard init</code> goes into the install's <code>backend/.env</code>, and a key added in the app goes
            into an owner-only <code>credentials.json</code> in Wizard's settings directory.
          </p>
        </Prose>
        <div className="mt-4 max-w-2xl">
          <CopyCommand command="wizard init --data-mode hybrid --provider ollama" />
        </div>
      </Section>

      <Section id="sizing" eyebrow="Hardware" title="How big a model do you need?">
        <DataTable
          caption="Model size guidance"
          headers={["Manager model size", "What Wizard does"]}
          rows={[
            ["4B parameters or fewer", "A short, deterministic loop: write the code, repair it, answer. About three model calls per question, and no verification pass."],
            ["Larger than 4B (7B and up is the useful range)", "The full investigation: the manager decides each step, revises the plan and verifies the result."],
            ["4B or fewer, Deep selected", "The manager decides each step again, but there is still no verification pass."],
          ]}
        />
        <p className="mt-6 text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Wizard keeps both models loaded only when they fit in about 60% of your RAM. Two 7B models need roughly 15 GB,
          so on a 16 GB machine Wizard releases each after it runs and reloads it next step; about 24 GB keeps both loaded.
          Using the same model for both roles keeps a
          single copy resident and removes reloads entirely. The Settings page shows Wizard's memory estimate and what
          it decided.
        </p>
      </Section>

      <NextSteps
        links={[
          { title: "Install Wizard", body: "Installs for macOS, Windows, Linux and Docker.", href: "/download" },
          { title: "Try it in the browser", body: "Cloud Mode runs a demo with no install.", href: "/cloud" },
          { title: "Configuration", body: "Every setting, with its default.", href: "/docs/reference/configuration" },
        ]}
      />
    </PageShell>
  )
}
