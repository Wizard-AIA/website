# Quickstart

From a fresh install to your first verified answer. This takes about five minutes once Wizard is installed; see [Installation](installation.md) if it is not.

> **No install yet?** Open the [Cloud Mode web app](https://wizardw2-cloud.vercel.app). It has a preloaded demo dataset and a few free questions, so you can follow steps 4 to 7 in the browser.

---

## 1. Choose your models

If you will use local models with Ollama, pull them first. A 7B instruct model as the manager gets you the full investigation, including verification:

```bash
ollama pull qwen2.5:7b          # manager: a plain instruct model
ollama pull qwen2.5-coder:7b    # worker: a code model
```

This pair runs on 16 GB of RAM (Wizard reloads each model as it switches roles); about 24 GB keeps both loaded. On a smaller machine, `qwen2.5:3b` works as the manager, but with a manager of 4B parameters or fewer Wizard runs a shorter loop with no verification pass.

Do not put a reasoning model (one that thinks out loud, such as `deepseek-r1`) in the manager role; it is slow there. See [Models & providers](/providers). Using a cloud provider instead? Skip this step and have your API key ready.

## 2. Set up a provider

```bash
wizard init
```

If you already ran `wizard init` during installation, run it again only to change your choices. It is a menu: pick a **provider** (Ollama, LM Studio, Anthropic, OpenAI, Gemini or a custom gateway), paste an API key if that provider needs one, then pick a **manager** and a **worker** from the models the provider actually offers. If Ollama has no models yet, `wizard init` suggests its own starter pair; pick the models you pulled above instead.

## 3. Start Wizard

```bash
wizard start
```

Your browser opens **http://localhost:3000**. The API and its interactive docs are at **http://localhost:8000/docs**. `wizard status` shows what is running; `wizard stop` stops it.

If anything looks wrong, run `wizard doctor` before anything else. It prints a fix for every check that fails.

## 4. Add your data

- **Upload a file**: CSV, TSV, Excel (`.xlsx`, `.xls`, `.xlsm`), JSON, NDJSON, Parquet or Feather. Encodings and delimiters are detected.
- **Or connect a source**: a SQL database, S3-compatible storage or MongoDB. See [Connectors & data](../concepts/connectors.md).
- **Optionally attach reference documents**: a data dictionary or a metrics definition as PDF, Word, Markdown, text or HTML. Wizard consults them when a question depends on what a column means.

Each table is available to the generated code by name, for example `tables["orders"]`.

## 5. Ask a real question

Ask the way you would ask a colleague:

```text
Which customer segments had the largest drop in order value last quarter, and is discounting part of the reason?
```

Pick a **depth** in the composer:

| Depth | What it does |
|---|---|
| **Auto** | Wizard decides how deep to go. Greetings and quick questions are answered directly. |
| **Fast** | One shot: no planning and no verification pass. |
| **Deep** | Always investigates analysis questions, and verifies them when the manager is larger than 4B parameters. |

## 6. Watch it work

Every step streams as it happens: the manager's reasoning, each move and what it found, the code the worker wrote, the program's output, and the answer token by token.

When a step fails, the traceback goes back to the worker and it repairs the code. When the output contradicts the plan, the manager changes the plan. You can press **Stop** at any time.

With a manager of 4B parameters or fewer, Wizard runs a shorter loop: write the code, repair it if needed, answer. Choosing **Deep** brings back the manager's step-by-step decisions, but not the verification pass.

## 7. Check the answer

Before you rely on a result, look at three things beside it:

1. **Verification**: the headline figure was recomputed a different way. It is marked verified, or flagged as a mismatch. (Skipped in Fast depth and with a manager of 4B parameters or fewer.)
2. **Grounding**: any figure in the written answer that appears in no execution output is flagged.
3. **Assumptions**: dropped nulls, inner joins, top-N cuts and similar choices, read from the code that actually ran.

See [Answers & verification](../concepts/verification.md) for what each check does and does not catch.

## 8. Keep what worked

- **Export** a finished turn as a runnable Python script or Jupyter notebook. See [Exporting an analysis](../guides/exporting-an-analysis.md).
- **Save it as a skill** so the same approach is reused next time. See [Skills](../concepts/skills.md).

---

## Next steps

- [Data modes & privacy](../concepts/data-modes-and-privacy.md) before you connect sensitive data or add a cloud model.
- [Execution & sandboxing](../concepts/execution-and-sandboxing.md) to understand what contains the generated code.
- [The wizard CLI](cli.md) for every command and flag.
