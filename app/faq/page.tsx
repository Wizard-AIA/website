import type { Metadata } from "next"
import type { ReactNode } from "react"
import { InlineLink, NextSteps, PageHeader, PageShell, Section } from "@/components/content-page"
import { REPO_URL } from "@/lib/wizard"

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Wizard: cost, privacy, system requirements, Windows support, models, Docker, upgrading, uninstalling and licensing.",
  alternates: { canonical: "/faq" },
}

interface Faq {
  q: string
  // Plain-text answer for the FAQPage structured data; `a` is what renders.
  text: string
  a: ReactNode
}

const GROUPS: { title: string; items: Faq[] }[] = [
  {
    title: "The basics",
    items: [
      {
        q: "What is Wizard?",
        text: "Wizard is an open-source data analysis agent. You give it a file or a database connection and ask a question in plain language. It writes and runs Python to investigate, checks the result and explains it.",
        a: (
          <p>
            An open-source data analysis agent. You give it a file or a database connection and ask a question in plain
            language. It writes and runs Python to investigate, checks the result and explains it, streaming
            every step to your browser. See <InlineLink href="/features">Features</InlineLink>.
          </p>
        ),
      },
      {
        q: "How is it different from asking a chatbot about my data?",
        text: "A chatbot predicts an answer. Wizard runs code against your data, reads the real output, changes its plan when the data disagrees, flags any number in its answer that no execution produced and, with a manager model larger than 4B parameters, recomputes the headline figure a different way.",
        a: (
          <p>
            A chatbot predicts an answer. Wizard runs code against your data, reads the real output, changes its plan
            when the data disagrees and flags any number in its answer that no execution produced. With a manager model
            larger than 4B parameters, it also recomputes the headline figure a different way.
          </p>
        ),
      },
      {
        q: "Is Wizard free?",
        text: "Yes. Wizard is released under the BSD 3-Clause license. Local models cost nothing to run. If you choose a cloud model provider, that provider bills you for API usage.",
        a: (
          <p>
            Yes. Wizard is released under the BSD 3-Clause license and costs nothing to use. Local models are free to
            run. If you choose a cloud provider such as Anthropic, OpenAI or Gemini, that provider bills you for API
            usage.
          </p>
        ),
      },
      {
        q: "Can I use it at work or in a commercial product?",
        text: "Yes. BSD 3-Clause permits commercial use and modification. Keep the copyright notice and disclaimer, and do not use the project's name to endorse a derivative without permission. It comes with no warranty.",
        a: (
          <p>
            Yes. BSD 3-Clause permits commercial use and modification. Keep the copyright notice and disclaimer, and do
            not use the project's name to endorse a derivative without permission. Like most open-source software, it
            comes with no warranty. <InlineLink href={`${REPO_URL}/blob/master/LICENSE`}>Read the license</InlineLink>.
          </p>
        ),
      },
    ],
  },
  {
    title: "Privacy and security",
    items: [
      {
        q: "Does my data leave my machine?",
        text: "Not in local-only mode, where every model runs on your machine and nothing is sent to a cloud model. In hybrid or cloud-only mode, prompts for the roles you put on a cloud model go to that provider. Summaries only reduces what those prompts carry, but it is best effort, not anonymisation.",
        a: (
          <p>
            Not in <code className="font-mono text-foreground">local-only</code> mode, where every model runs on your
            machine and nothing is sent to a cloud model. In <code className="font-mono text-foreground">hybrid</code> or{" "}
            <code className="font-mono text-foreground">cloud-only</code> mode, prompts for the roles you put on a cloud
            model go to that provider. Summaries only reduces what those prompts carry, but it is best effort, not
            anonymisation. See <InlineLink href="/security#data-modes">data modes</InlineLink>.
          </p>
        ),
      },
      {
        q: "Is it safe to let an AI run code on my computer?",
        text: "Wizard screens every program with a static code guard and runs it in a sandboxed subprocess by default. Writes are confined to the session workspace (on Linux this needs a kernel with Landlock); on Linux and macOS, reads are limited and outbound network is denied as well. On Windows, sandboxed code can still read your files and reach the network. For data you did not write yourself, use the Docker backend with its network disabled.",
        a: (
          <p>
            Wizard screens every program with a static code guard and runs it in a sandboxed subprocess by default.
            Writes are confined to the session workspace (on Linux this needs a kernel with Landlock); on Linux and macOS,
            reads are limited and outbound network is denied as well. On Windows, sandboxed code can still read your files and reach the network. For
            data you did not write yourself, use the Docker backend with its network disabled. The{" "}
            <InlineLink href="/security">security page</InlineLink> has the details and a self-test.
          </p>
        ),
      },
      {
        q: "How do I report a security problem?",
        text: "Privately, through a GitHub security advisory on the Wizard-w2 repository. Please do not open a public issue or post a proof of concept.",
        a: (
          <p>
            Privately, through a{" "}
            <InlineLink href={`${REPO_URL}/security/advisories/new`}>GitHub security advisory</InlineLink>. Please do not
            open a public issue or post a proof of concept.
          </p>
        ),
      },
    ],
  },
  {
    title: "Installing and running",
    items: [
      {
        q: "What do I need to run it?",
        text: "macOS (Apple Silicon or Intel), Linux (x86-64 or ARM64) or Windows 10/11 (x86-64). Wizard needs Python 3.12+, Node.js 20+, uv and pnpm; wizard init offers to install whichever are missing. Ollama or LM Studio is needed only for local models. Docker is optional.",
        a: (
          <p>
            macOS (Apple Silicon or Intel), Linux (x86-64 or ARM64) or Windows 10/11 (x86-64). Wizard needs Python 3.12+,
            Node.js 20+, uv and pnpm; <code className="font-mono text-foreground">wizard init</code> uses what you have and
            offers to install whatever is missing. Ollama or LM Studio is needed only for local models. Docker is
            optional. The installers themselves do not need administrator rights; on Linux, installing a missing
            prerequisite may ask for sudo.
          </p>
        ),
      },
      {
        q: "Does it work on Windows?",
        text: "Yes, on Windows 10 and 11 (x86-64), installed with PowerShell or Scoop. Homebrew is for macOS and Linux only. Windows on ARM is not supported yet.",
        a: (
          <p>
            Yes, on Windows 10 and 11 (x86-64). Install it from PowerShell with{" "}
            <code className="font-mono text-foreground">irm https://wizardw2.vercel.app/install.ps1 | iex</code>, or with
            Scoop. Homebrew is for macOS and Linux only. Windows on ARM is not supported yet. See{" "}
            <InlineLink href="/download">Download</InlineLink>.
          </p>
        ),
      },
      {
        q: "Do I need a GPU or a big model?",
        text: "No GPU is required. Small Ollama models run on a laptop. With a manager of 4B parameters or fewer, Wizard runs a shorter loop without the verification pass; a 7B manager gets the full investigation. With a 7B worker, 16 GB of RAM works with a model reload per step, and about 24 GB keeps both loaded.",
        a: (
          <p>
            No GPU is required, and small Ollama models run on a laptop. With a manager of 4B parameters or fewer, Wizard
            runs a shorter loop without the verification pass. A 7B manager gets the full investigation. With a 7B
            worker, 16 GB of RAM works with a model reload per step, and about 24 GB keeps both loaded. See{" "}
            <InlineLink href="/providers#sizing">model sizing</InlineLink>.
          </p>
        ),
      },
      {
        q: "Is Docker required?",
        text: "No. By default code runs in a sandboxed subprocess of the backend. Docker is an opt-in backend that gives each session its own container. The Docker Compose setup disables its network; set SANDBOX_NETWORK_DISABLED=true to do the same elsewhere.",
        a: (
          <p>
            No. By default code runs in a sandboxed subprocess of the backend. Docker is an opt-in backend that gives each
            session its own container. The Docker Compose setup disables its network; set{" "}
            <code className="font-mono text-foreground">SANDBOX_NETWORK_DISABLED=true</code> to do the same elsewhere.
          </p>
        ),
      },
      {
        q: "Can I try it without installing anything?",
        text: "Yes. Cloud Mode runs Wizard in your browser with a preloaded demo dataset and a few free questions. You can also open the repository in GitHub Codespaces.",
        a: (
          <p>
            Yes. <InlineLink href="/cloud">Cloud Mode</InlineLink> runs Wizard in your browser with a preloaded demo
            dataset and a few free questions. You can also open the repository in GitHub Codespaces.
          </p>
        ),
      },
      {
        q: "Something is not working. Where do I start?",
        text: "Run wizard doctor. It checks the install, the prerequisites, your configuration and the running service, and prints a fix for anything that fails.",
        a: (
          <p>
            Run <code className="font-mono text-foreground">wizard doctor</code>. It checks the install, the prerequisites,
            your configuration and the running service, and prints a fix for anything that fails. Then see{" "}
            <InlineLink href="/docs/troubleshooting/edge-cases">Troubleshooting</InlineLink>.
          </p>
        ),
      },
    ],
  },
  {
    title: "Upgrading and removing",
    items: [
      {
        q: "How do I upgrade, and will I keep my history?",
        text: "In v1.0.16 and earlier, upgrading does not carry over chat history, memory or uploaded files, because they are stored inside the installed version's folder. Saved connections are kept. Back up before upgrading; Homebrew deletes the old folder during the upgrade. A fix is planned for 1.0.17.",
        a: (
          <p>
            In v1.0.16 and earlier, upgrading does not carry over chat history, memory or uploaded files, because they are
            stored inside the installed version's folder. Saved connections are kept. Back up first: Homebrew deletes the
            old folder during the upgrade. A fix is planned for 1.0.17. The steps for each install method are in{" "}
            <InlineLink href="/docs/getting-started/upgrading">Upgrading &amp; uninstalling</InlineLink>.
          </p>
        ),
      },
      {
        q: "How do I uninstall it?",
        text: "Run wizard uninstall to remove the program and keep your settings, or wizard uninstall --purge to remove everything, including API keys. Homebrew and Scoop installs are removed with their own uninstall commands.",
        a: (
          <p>
            <code className="font-mono text-foreground">wizard uninstall</code> removes the program and keeps your
            settings. <code className="font-mono text-foreground">wizard uninstall --purge</code> removes everything,
            including API keys. Homebrew and Scoop installs are removed with their own uninstall commands, and{" "}
            <code className="font-mono text-foreground">wizard uninstall</code> tells you which.
          </p>
        ),
      },
    ],
  },
  {
    title: "The project",
    items: [
      {
        q: "Who builds Wizard?",
        text: "Wizard is an independent open-source project under the Wizard-AIA GitHub organization, led by Aniket Saha. Decisions and their reasoning are made in public issues and pull requests.",
        a: (
          <p>
            Wizard is an independent open-source project under the Wizard-AIA GitHub organization, led by Aniket Saha.
            Decisions and their reasoning are made in public issues and pull requests. See{" "}
            <InlineLink href="/about">About</InlineLink>.
          </p>
        ),
      },
      {
        q: "How can I contribute?",
        text: "Fork the repository, branch and open a pull request against master. Commits follow Conventional Commits. Changes to the sandbox, code guard or session handling need tests that show the boundary holds.",
        a: (
          <p>
            Fork the repository, branch and open a pull request against{" "}
            <code className="font-mono text-foreground">master</code>. Commits follow Conventional Commits. Changes to the
            sandbox, code guard or session handling need tests that show the boundary holds. Read{" "}
            <InlineLink href={`${REPO_URL}/blob/master/CONTRIBUTING.md`}>CONTRIBUTING.md</InlineLink>.
          </p>
        ),
      },
      {
        q: "How do I cite Wizard in research?",
        text: "The repository includes a CITATION.cff file, and GitHub's Cite this repository button produces APA and BibTeX from it.",
        a: (
          <p>
            The repository includes a <InlineLink href={`${REPO_URL}/blob/master/CITATION.cff`}>CITATION.cff</InlineLink>{" "}
            file, and GitHub's <em>Cite this repository</em> button produces APA and BibTeX from it. A BibTeX entry is
            also on the <InlineLink href="/about#cite">About page</InlineLink>.
          </p>
        ),
      },
    ],
  },
]

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: GROUPS.flatMap((g) =>
    g.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.text },
    })),
  ),
}

export default function FaqPage() {
  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <PageHeader
        eyebrow="FAQ"
        title="Frequently asked questions"
        lead="Short answers, with links to the detail. If your question is not here, open an issue on GitHub."
      />

      {GROUPS.map((group) => (
        <Section key={group.title} title={group.title}>
          <div className="border border-border divide-y divide-border">
            {group.items.map((item) => (
              <details key={item.q} className="group px-5 sm:px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base sm:text-lg">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="mt-1 font-mono text-muted-foreground transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="mt-3 max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">{item.a}</div>
              </details>
            ))}
          </div>
        </Section>
      ))}

      <NextSteps
        links={[
          { title: "Documentation", body: "Install, concepts, guides and reference.", href: "/docs" },
          { title: "Download", body: "Installs for macOS, Windows, Linux and Docker.", href: "/download" },
          { title: "GitHub", body: "Issues, discussions and source code.", href: REPO_URL },
        ]}
      />
    </PageShell>
  )
}
