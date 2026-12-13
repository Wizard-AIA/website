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
import { CLOUD_APP_URL } from "@/lib/cloud-url"
import { REPO_URL } from "@/lib/wizard"

export const metadata: Metadata = {
  title: "Cloud Mode",
  description:
    "Try Wizard in your browser with no install: a preloaded demo dataset, a few free questions, then your own OpenAI, Anthropic or Gemini key. Each visitor gets an isolated, time-limited session.",
  alternates: { canonical: "/cloud" },
}

export default function CloudPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Cloud Mode"
        title={
          <>
            Try Wizard in the browser.
            <br className="hidden sm:block" /> <span className="text-muted-foreground">Nothing to install.</span>
          </>
        }
        lead="Cloud Mode is the same Wizard workspace, hosted, so you can see how it investigates a question before you install anything. It starts with a demo dataset and a few free questions."
      >
        <ButtonLink href={CLOUD_APP_URL}>Open the web app</ButtonLink>
        <ButtonLink href="/download" variant="secondary">
          Install locally instead
        </ButtonLink>
      </PageHeader>

      <Section id="how" eyebrow="How it works" title="Demo first, then your own key">
        <CardGrid columns={3}>
          <Card title="1. Ask about the demo data" meta="No key needed">
            <p>
              A three-table SaaS revenue dataset (orders, accounts and campaigns) is preloaded with a business glossary.
              Each browser session gets a small number of free questions on it.
            </p>
          </Card>
          <Card title="2. Add your own key" meta="Bring your own key">
            <p>
              To keep going, or to analyse your own data, add an OpenAI, Anthropic or Gemini API key. It is held in that
              session's memory only and is not written to disk.
            </p>
          </Card>
          <Card title="3. Install when it fits" meta="Local, hybrid or cloud">
            <p>
              For private data, local models or long sessions, install Wizard on your own machine. Everything you saw in
              the browser works the same way there.
            </p>
          </Card>
        </CardGrid>
      </Section>

      <Section
        id="limits"
        eyebrow="Boundaries"
        title="What the hosted version allows"
        intro="Hosted mode is a multi-visitor server, so it applies stricter defaults than a local install. These are the defaults Wizard's hosted mode enforces."
      >
        <DataTable
          caption="Hosted mode defaults"
          headers={["Setting", "Hosted default"]}
          rows={[
            ["Free demo questions", "5 per session, 20 per IP address per day"],
            ["Data mode", "cloud-only, with summaries only on by default"],
            ["Code execution", "A sandbox per session, with outbound network disabled for Docker sandboxes"],
            ["Sandbox memory", "512 MB"],
            ["Upload size", "25 MB per file"],
            ["Idle session lifetime", "30 minutes idle, then the session, its files and its stored records are deleted"],
            ["Turned off", "Database connections, web search, installing skills or models, changing server settings"],
          ]}
        />
        <p className="mt-6 text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Every browser session receives its own capability token, and every request and reconnect must carry it, so one
          visitor cannot read another's session.
        </p>
      </Section>

      <Section id="privacy" eyebrow="Your data" title="What happens to what you upload">
        <Prose>
          <p>
            Hosted mode is <strong>cloud-only</strong>: your questions, and summaries of your data, are sent to the model
            provider whose key is in use. With summaries only on, prompts carry computed summaries and error types rather
            than raw rows. That is best effort, not anonymisation. Do not upload data you are not allowed to share with
            that provider.
          </p>
          <p>
            Uploaded files live in your session's workspace and are deleted, with the session's records, once it has been idle for 30 minutes. For sensitive data,
            run Wizard locally in <code>local-only</code> mode, where nothing is sent to a cloud model.
          </p>
        </Prose>
        <div className="mt-6">
          <Callout title="A demo, not a service">
            <p>
              The hosted version runs on a single small server. It can be slow under load or briefly unavailable, and it
              comes with no uptime promise. If it is down, the{" "}
              <InlineLink href="/download">local install</InlineLink> takes a few minutes.
            </p>
          </Callout>
        </div>
      </Section>

      <Section id="self-host" eyebrow="Self-hosting" title="Run your own hosted instance">
        <Prose>
          <p>
            The hosted stack (backend, Redis and a TLS proxy) ships in the main repository with a step-by-step guide,
            including the settings above. See{" "}
            <InlineLink href={`${REPO_URL}/blob/master/docs/hosted-cloud.md`}>docs/hosted-cloud.md</InlineLink> and the{" "}
            <InlineLink href="/docs/getting-started/cloud-mode">Cloud Mode docs</InlineLink>.
          </p>
        </Prose>
      </Section>

      <NextSteps
        links={[
          { title: "Install locally", body: "macOS, Linux and Windows, in a few minutes.", href: "/download" },
          { title: "Data modes & privacy", body: "Exactly what may leave your machine.", href: "/docs/concepts/data-modes-and-privacy" },
          { title: "FAQ", body: "Short answers to common questions.", href: "/faq" },
        ]}
      />
    </PageShell>
  )
}
