# Data Modes, Privacy & Air-Gap Governance

In enterprise analytics, data residency and confidentiality are non-negotiable. Wizard replaces implicit network trust with an explicit, cryptographically verifiable **Data Mode Governance Engine**.

---

## 1. The Three Governance Modes

Set `DATA_MODE` in `backend/.env`, or switch it in the app. It is one setting for the whole install: a switch is saved and applies to every session. Left empty, it is `cloud-only` when `API_PROVIDER` is a cloud provider and `local-only` otherwise.

| Mode | Which providers a role may use | What leaves your machine |
|---|---|---|
| **`local-only`** | Local ones only. A cloud or remote provider is refused. | No prompts, embeddings or web searches. Downloads you start yourself (models, packages, skills) still use the network. |
| **`hybrid`** | Local or cloud, role by role. | Prompts for cloud roles, filtered under "Summaries only". |
| **`cloud-only`** | Cloud or remote ones. | Prompts for every role, filtered under "Summaries only". |

---

## 2. Hard Security Boundaries vs "Silent Fallbacks"

The mode is checked at the one place every model call passes through. A call the mode forbids is refused with the mode, the role and the provider named.

**Switching mode never moves a role to another provider or model.** Roles the new mode forbids are named on screen and their calls are refused until you pick a model. A switch to `local-only` with no local provider at all is refused.

---

## 3. "Summaries only" (`DATA_SCHEMA_ONLY`, on by default)

When a prompt is going to a cloud provider, Wizard filters it on your machine first. It is decided per prompt: with a cloud manager and a local worker, the planner's prompt is filtered and the coder's is not.

**What the cloud model gets:** table and column names, types, null rates, computed summaries, grouped totals and category labels, and the error type and line when code fails.

**What is withheld:** data rows, column dumps, email addresses, and values of identifier, contact, person-name and free-text columns. In an answer you still see your own values: the model writes a numbered placeholder and Wizard fills it in locally.

**What it does not cover:**
- **What you type** is sent as you typed it.
- **Reference documents** you attach are sent as text, with recognised secrets and identifiers masked in prompts. The upload says so.
- **Small lookup tables** (a code and its name) are treated as reference data.
- It is **best effort, not anonymisation**. A transformed or rounded value is not recognised, and an aggregate can imply something about a person. If data must not leave the machine, use `local-only`.

You can turn it on or off for one dataset or one connection, or leave it following the session default.

---

## 4. Embeddings (document, memory and skill search)

- **`local-only`:** cloud embedders are not used.
- **`hybrid` and `cloud-only`:** a remote embedder, if you use one, receives the text **as written**, including whole reference documents and your questions. "Summaries only" does not filter embedding requests. Set `EMBEDDINGS_REMOTE_ENABLED=false` to embed on this machine only.
- **When the embedder fails or is not allowed:** Wizard uses a local sentence-transformers model if one is installed, otherwise search ranks by keywords (BM25). A failure is shown with the model and the reason.

---

## 5. Credential Security & Token Protection

1. **Storage Isolation**: API keys are saved in `credentials.json` within the OS-specific configuration path (`~/Library/Application Support/Wizard` or `~/.config/wizard`) with restricted file permissions (`0600`).
2. **Zero Plaintext API Exposure**: Control plane API endpoints never return plaintext API keys. The frontend displays only masked indicators (e.g. `...e8b4`).
3. **Log Sanitization**: API keys, bearer tokens, and user credentials are scrubbed by the structured logger before records are committed to disk.

---

## 6. Financial & Token Auditing

Every turn in `cloud-only` and `hybrid` mode logs structured usage telemetry:
- Prompt tokens, completion tokens, and cache-hit ratios.
- Real-time cost computation mapped against official provider rate cards.
- In `local-only` mode, the cost ledger displays an explicit `"0 egress / air-gapped"` status.

---

## 7. Hosted Cloud Mode (`HOSTED_MODE=true`)

When accessing Wizard through the public browser deployment (`wizardw2-cloud.vercel.app`) instead of a local CLI install, multi-tenant boundaries are enforced automatically:

- **Session Capability Tokens:** Each browser tab receives a per-session secret (`X-Session-Token` over REST and `wizard-session-token` WebSocket subprotocol). Global session listing, DLQ inspection, and config mutation endpoints return `403`.
- **In-Memory BYOK Keys:** Visitors can bring their own Gemini, OpenAI, or Anthropic API key (`PUT /api/session/llm-keys`), which stays strictly in memory for that ephemeral session (never written to disk) and is wiped when the session expires (30-minute idle TTL).
- **Isolated Docker Sandboxes:** Generated Python runs inside per-session containers with `SANDBOX_NETWORK_DISABLED=true`, `512m` memory cap, and database connector endpoints disabled.
- **Locked Residency Mode:** Hosted mode forces `cloud-only` with `DATA_SCHEMA_ONLY=true` enabled by default. Install Wizard locally via `wizard init` for `local-only` or `hybrid` workflows.

