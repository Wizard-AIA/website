# Cloud Mode

Cloud Mode is Wizard's browser workspace served from a shared server, so you can try it with nothing installed. Open it at **[wizardw2-cloud.vercel.app](https://wizardw2-cloud.vercel.app)**.

---

## Using the hosted demo

1. **Ask about the demo data.** A three-table SaaS revenue dataset (`demo_orders.csv`, `demo_accounts.csv`, `demo_campaigns.csv`) is preloaded with a business glossary. Each browser session gets a few free questions on it.
2. **Add your own key to continue.** To keep going, or to analyse your own data, add an OpenAI, Anthropic or Gemini API key. It is held in your session's memory only and is never written to disk.
3. **Install locally for real work.** Private data, local models, database connections and long sessions need a local install. See [Installation](installation.md).

## What is different from a local install

Hosted mode is a multi-visitor server, so it applies stricter defaults:

| Setting | Hosted default |
|---|---|
| Free demo questions | 5 per session, 20 per IP address per day |
| Data mode | `cloud-only`, with "Summaries only" on by default |
| Code execution | A sandbox per session, with outbound network disabled for Docker sandboxes |
| Sandbox memory | 512 MB |
| Upload size | 25 MB |
| Idle session lifetime | 30 minutes, then the session, its files and its records are deleted |
| Turned off | Database connections, web search, installing skills or models, changing server settings |

Every browser session gets its own capability token, required on every request and reconnect, so one visitor cannot reach another's session.

> **Do not upload confidential or personal data to the hosted demo.** Prompts go to the model provider whose key is in use. "Summaries only" withholds raw rows, but it is best effort, not anonymisation. See [Data modes & privacy](../concepts/data-modes-and-privacy.md).

## Running your own hosted instance

Setting `HOSTED_MODE=true` on a backend applies the defaults above. The main repository ships a complete stack (backend, Redis and a Caddy TLS proxy) under `deploy/hosted/`, and a step-by-step guide for deploying it on a small always-on VM with the workspace on Vercel:

- [docs/hosted-cloud.md](https://github.com/Wizard-AIA/Wizard-w2/blob/master/docs/hosted-cloud.md)

Each limit in the table is a setting (`HOSTED_DEMO_MAX_TURNS`, `HOSTED_DEMO_IP_DAILY_TURNS`, `SANDBOX_MEM_LIMIT`, `MAX_UPLOAD_BYTES`, `SESSION_TTL_SECONDS`) that you can change for your own instance.
