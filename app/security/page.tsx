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
import { REPO_URL } from "@/lib/wizard"

export const metadata: Metadata = {
  title: "Security",
  description:
    "How Wizard contains the code it writes: a static code guard, OS-native sandboxing on macOS, Linux and Windows, optional Docker isolation, data modes that decide what may leave your machine, and a self-test you can run.",
  alternates: { canonical: "/security" },
}

const ADVISORY_URL = `${REPO_URL}/security/advisories/new`

export default function SecurityPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Security"
        title={
          <>
            Generated code is untrusted.
            <br className="hidden sm:block" /> <span className="text-muted-foreground">Wizard treats it that way.</span>
          </>
        }
        lead="Wizard writes and runs Python on your machine. This page explains what stands between that code and the rest of your system, what each platform can and cannot enforce, and how to check it yourself instead of taking our word for it."
      >
        <ButtonLink href="/docs/concepts/execution-and-sandboxing">Read the sandbox docs</ButtonLink>
        <ButtonLink href={ADVISORY_URL} variant="secondary">
          Report a vulnerability
        </ButtonLink>
      </PageHeader>

      <Section
        id="layers"
        eyebrow="Defence in depth"
        title="Layers before code touches anything"
        intro="Every run passes the code guard, then runs in either the OS sandbox or a container, inside a workspace scoped to its session. Each layer assumes the one before it can fail."
      >
        <CardGrid>
          <Card title="1. Static code guard" meta="Before execution">
            <p>
              Every program is parsed before it runs. The guard rejects restricted imports, dynamic execution,
              interpreter-internals traversal, reflection with computed attribute names and file access outside the
              workspace. Malformed code is treated as a typo for the model to fix, not as an attack.
            </p>
          </Card>
          <Card title="2a. OS-native sandbox" meta="EXECUTION_BACKEND=host (default)">
            <p>
              Each session gets its own subprocess, restricted by the operating system. Writes are confined to the
              session workspace and memory and process counts are capped. On Linux and macOS, outbound network is
              denied and reads are limited to the paths Wizard grants.
            </p>
          </Card>
          <Card title="2b. Container isolation" meta="EXECUTION_BACKEND=docker (opt-in)">
            <p>
              Instead of the OS sandbox: one container per session with all capabilities dropped, no-new-privileges,
              memory and PID limits and a per-execution timeout. Only the session workspace is mounted. Set{" "}
              <code className="font-mono text-foreground">SANDBOX_DOCKER_RUNTIME=runsc</code> to run it under gVisor.
            </p>
          </Card>
          <Card title="3. Scoped workspace" meta="Host and Docker backends">
            <p>
              Each session writes only to its own workspace directory. With the host or Docker backend, code never runs
              inside the Wizard API process, which holds your keys. The <code className="font-mono text-foreground">inprocess</code>{" "}
              backend, which you have to choose explicitly, has no isolation.
            </p>
          </Card>
        </CardGrid>
      </Section>

      <Section
        id="platforms"
        eyebrow="Per platform"
        title="What your operating system can enforce"
        intro="Containment differs by platform. Wizard reports what it could enforce on your machine, with a reason for every gap, instead of assuming."
      >
        <DataTable
          caption="Host sandbox by platform"
          headers={["Platform", "Mechanism", "Writes outside workspace", "Reads outside workspace", "Outbound network"]}
          rows={[
            ["Linux", "Landlock and a seccomp filter", "Blocked (needs Landlock, Linux 5.13+)", "Limited", "Denied, loopback included"],
            ["macOS", "Deny-by-default sandbox-exec profile", "Blocked", "Limited", "Denied, loopback included"],
            [
              "Windows 10/11",
              "Job object and Low integrity level",
              "Blocked",
              <strong key="wr" className="text-foreground font-medium">Not limited</strong>,
              <strong key="wn" className="text-foreground font-medium">Not enforced</strong>,
            ],
            ["Docker (any OS)", "Container per session, cap_drop=ALL", "Blocked", "Only the workspace is mounted", <span key="dn">Off in Docker Compose; otherwise open unless <code className="font-mono text-foreground">SANDBOX_NETWORK_DISABLED=true</code></span>],
          ]}
        />
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Prose>
            <p>
              <strong>HOST_SANDBOX</strong> controls how strict the host backend is. <code>best-effort</code> (the
              default) applies whatever the OS supports, so on a Linux kernel without Landlock, writes are not confined.{" "}
              <code>require</code> refuses to run code at all when files or network cannot be contained. Since v1.0.16
              code is refused, not run somewhere weaker, when its sandbox cannot start.
            </p>
          </Prose>
          <Prose>
            <p>
              <strong>For data or questions you did not write yourself</strong>, use the Docker backend with{" "}
              <code>SANDBOX_NETWORK_DISABLED=true</code>, or the host backend with <code>HOST_SANDBOX=require</code> on
              Linux or macOS. A dataset can carry text that tries to steer the model. On Windows, generated code can read
              your files and reach the network, so use Docker there.
            </p>
          </Prose>
        </div>
      </Section>

      <Section
        id="verify"
        eyebrow="Verify it"
        title="Run the self-test instead of trusting this page"
      >
        <Prose>
          <p>
            On the host backend, open <strong>Settings</strong> and press <strong>Run Security Self-Test</strong>. Wizard
            spawns a probe inside the sandbox that tries to write outside the workspace, open an outbound connection and
            allocate past the memory ceiling, and reports what stopped each attempt. The same check is available from the
            command line (add an <code>X-API-Key</code> header if you set <code>API_KEY</code>):
          </p>
        </Prose>
        <pre className="mt-4 overflow-x-auto border border-border bg-black px-4 py-3 font-mono text-sm text-white/90">
          curl http://localhost:8000/api/sandbox/selftest
        </pre>
      </Section>

      <Section
        id="data-modes"
        eyebrow="Your data"
        title="Data modes decide what may leave your machine"
        intro="A data mode is set once and enforced across every model role, so a cloud model cannot be picked by accident for a local-only setup."
      >
        <DataTable
          caption="Data modes"
          headers={["Mode", "Models allowed", "What can leave the machine"]}
          rows={[
            ["local-only", "Ollama and LM Studio only", "Nothing goes to a cloud model, and tools that reach the network themselves, such as web search, are unavailable."],
            ["hybrid", "Local and cloud, chosen per role", "Prompts for the roles you put on a cloud model."],
            ["cloud-only", "Anthropic, OpenAI, Gemini or a custom gateway (even one on your own machine)", "Prompts for every role."],
          ]}
        />
        <div className="mt-6">
          <Callout title="“Summaries only” is best effort, not anonymisation">
            <p>
              With summaries only on, prompts sent to a cloud model carry computed summaries and error types instead of
              raw rows. It reduces what leaves your machine; it does not guarantee that no value ever does. Reference
              documents you attach are sent as text. See{" "}
              <InlineLink href="/docs/concepts/data-modes-and-privacy">Data modes &amp; privacy</InlineLink>.
            </p>
          </Callout>
        </div>
      </Section>

      <Section id="deployment" eyebrow="Running it" title="Deployment notes">
        <CardGrid>
          <Card title="Local by default">
            <p>
              The Docker Compose setup publishes its ports on 127.0.0.1 only. Nothing is reachable from another machine
              until you choose to expose it.
            </p>
          </Card>
          <Card title="Exposing it to a network">
            <p>
              Set <code className="font-mono text-foreground">API_KEY</code> (API routes then require{" "}
              <code className="font-mono text-foreground">X-API-Key</code>), a narrow{" "}
              <code className="font-mono text-foreground">CORS_ALLOW_ORIGINS</code>, and put it behind the{" "}
              <code className="font-mono text-foreground">production</code> nginx profile.
            </p>
          </Card>
          <Card title="The Docker socket">
            <p>
              The Docker backend mounts the host Docker socket so it can create sandbox containers. That is equivalent to
              root on the host. Run Wizard on a machine you trust.
            </p>
          </Card>
          <Card title="Cloud spend">
            <p>
              When a cloud model runs, Wizard estimates and shows the cost of each turn. There is no hard spending limit
              yet, so set a budget with your provider.
            </p>
          </Card>
        </CardGrid>
      </Section>

      <Section id="supply-chain" eyebrow="Supply chain" title="How releases are built and checked">
        <Prose>
          <p>
            Every pull request to the main repository runs CodeQL, dependency audits, secret scanning, the backend test
            suite, mutation testing, sanitizer builds and chaos tests. Fuzzing runs on changes to the security and
            ingestion code and again every week. GitHub Actions there are pinned to commit SHAs.
          </p>
          <p>
            The installers and <code>wizard update</code> check every archive's SHA-256 against the release's{" "}
            <code>SHA256SUMS</code> before unpacking. That protects against corrupt or altered downloads in transit.
            Because the checksum file ships in the same release, it is an integrity check, not a signature.
          </p>
        </Prose>
      </Section>

      <Section id="report" eyebrow="Disclosure" title="Found a way through? Tell us privately first.">
        <Prose>
          <p>
            Please do not open a public issue or post a proof of concept. Open a{" "}
            <InlineLink href={ADVISORY_URL}>private security advisory on GitHub</InlineLink> with reproduction steps and the
            impact you see. The full policy, including supported versions, is in{" "}
            <InlineLink href={`${REPO_URL}/blob/master/SECURITY.md`}>SECURITY.md</InlineLink>.
          </p>
        </Prose>
      </Section>

      <NextSteps
        links={[
          { title: "Execution & sandboxing", body: "The full technical reference for each backend.", href: "/docs/concepts/execution-and-sandboxing" },
          { title: "Permissions & consent", body: "What Wizard asks before it installs, connects or writes.", href: "/docs/concepts/permissions-and-consent" },
          { title: "Privacy", body: "What this website and the hosted demo collect.", href: "/privacy" },
        ]}
      />
    </PageShell>
  )
}
