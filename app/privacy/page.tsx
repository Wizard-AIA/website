import type { Metadata } from "next"
import { DataTable, InlineLink, PageHeader, PageShell, Prose, Section } from "@/components/content-page"
import { CLOUD_APP_URL } from "@/lib/cloud-url"
import { REPO_URL } from "@/lib/wizard"

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What this website, the Wizard app you install and the hosted Cloud Mode demo collect, and where your data goes.",
  alternates: { canonical: "/privacy" },
}

export default function PrivacyPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Privacy"
        title="Privacy"
        lead="A plain description of what this website, the Wizard app and the hosted demo collect. Wizard is an open-source project, so every statement below can be checked against the source code."
      />

      <Section id="website" title="This website">
        <Prose>
          <p>
            This site is static and has no accounts, forms or cookies of its own. It uses Vercel Web Analytics and Vercel
            Speed Insights to count page views and measure how fast pages load. That data is aggregated and is used only
            to see which pages are read and whether they are slow.
          </p>
          <p>
            The install commands on this site (<code>install.sh</code>, <code>install.ps1</code>,{" "}
            <code>wizard.json</code>) redirect to release files hosted on GitHub, so downloading them is subject to
            GitHub's privacy statement.
          </p>
        </Prose>
      </Section>

      <Section id="app" title="The Wizard app you install">
        <Prose>
          <p>
            Wizard does not send usage analytics or crash reports anywhere. Your data, chat history and settings stay on
            your machine. The app contacts other services only in these cases:
          </p>
        </Prose>
        <div className="mt-6">
          <DataTable
            caption="When the installed app makes network requests"
            headers={["When", "Where it goes"]}
            rows={[
              ["You use a cloud model (hybrid or cloud-only mode)", "Prompts go to the provider you chose: Anthropic, OpenAI, Google or your gateway."],
              ["You use a local model", "Your own Ollama or LM Studio server, normally on the same machine."],
              ["You connect a database or object store", "That database or store, with the credentials you saved."],
              ["You run wizard init, wizard update or an installer", "GitHub for the release and its checksums; the Python and npm package registries for dependencies."],
              ["You run wizard doctor --network", "GitHub and your model provider, to test connectivity."],
              ["You install a skill or a model", "GitHub for skills. Models are downloaded by Ollama or LM Studio from their own registries."],
              ["The agent searches the web (hybrid or cloud-only mode only)", "DuckDuckGo, with the search query."],
              ["Code in a Docker sandbox with network enabled installs a package", "The Python package index."],
              ["You set OTLP_ENDPOINT", "Your tracing collector. In local-only mode, spans bound for another machine are dropped."],
            ]}
          />
        </div>
        <div className="mt-6">
          <Prose>
            <p>
              In <code>local-only</code> mode no model call leaves your machine, and tools that reach the network
              themselves, such as web search, are unavailable. See{" "}
              <InlineLink href="/docs/concepts/data-modes-and-privacy">Data modes &amp; privacy</InlineLink>.
            </p>
          </Prose>
        </div>
      </Section>

      <Section id="cloud" title="Cloud Mode (the hosted demo)">
        <Prose>
          <p>
            The <InlineLink href={CLOUD_APP_URL}>hosted web app</InlineLink> runs Wizard on a server, so what you upload
            and ask is processed there. Hosted mode is cloud-only: your questions, and summaries of your data, are sent to
            the model provider whose key is in use. An API key you add is held in your session's memory only and is not
            written to disk. A session idle for 30 minutes is deleted, with its files and records. To limit abuse of the
            free demo, the server counts demo questions per IP address per day.
          </p>
          <p>Do not upload personal or confidential data to the hosted demo. Install Wizard locally for that.</p>
        </Prose>
      </Section>

      <Section id="contact" title="Questions">
        <Prose>
          <p>
            Open an issue on <InlineLink href={`${REPO_URL}/issues`}>GitHub</InlineLink>. For anything security-related,
            use a <InlineLink href={`${REPO_URL}/security/advisories/new`}>private security advisory</InlineLink> instead.
          </p>
          <p className="text-sm">Last updated December 2026.</p>
        </Prose>
      </Section>
    </PageShell>
  )
}
