# Answers & Verification

A model can write a confident, plausible and wrong number. Wizard's answers come with three checks, so you can tell which numbers to trust and which to look at again. The grounding check and the assumptions list run on every answer. Second-route verification runs when the conditions below are met.

---

## 1. Second-route verification (`AGENT_VERIFY`)

After the investigation, the manager asks for the headline result to be re-derived by a **different route**: a different grouping, a different join order, a count computed from raw rows instead of a summary. The two results are compared and the answer is marked **verified** or flagged as a **mismatch**.

**What it catches:** the class of error no self-review catches, such as a join at the wrong grain that silently duplicates rows, or a filter applied in one place and not another.

**What it does not catch:** a question that was misunderstood in the first place. If both routes answer the wrong question, they agree.

**When it does not run:**

- With a manager model of **4B parameters or fewer** (the compact tier), even in **Deep** depth. Use a larger manager, or pin `AGENT_TIER=balanced`, to get it.
- In **Fast** depth.
- On simple single-figure questions that Auto answers directly.
- When the result came from the cache, because re-deriving an identical result would add nothing.
- When a turn is about to hit its time limit: verification is the first thing Wizard gives up.

## 2. Grounding check (`AGENT_GROUNDING_CHECK`)

Every number in the written answer is compared with the output of the code that actually ran. A number that appears in no execution output is **flagged**, not removed.

- The comparison respects the answer's own precision: `3.14` for an output of `3.14159` is reporting, not invention.
- Magnitude words are understood: `1.23 million` matches `1230000`.
- It is deterministic: no model is involved, so the check cannot be talked out of a flag.

## 3. Assumptions, read from the code

Some decisions change what a number means without changing whether the code runs. Wizard reads them back out of the code that executed, not out of the model's description of it:

| In the code | What it means for the result |
|---|---|
| `dropna(...)` | Rows with missing values were excluded, so the result is computed on a subset. |
| `fillna(...)` | Missing values were substituted, which moves any mean, sum or count computed after it. |
| `how="inner"` | An inner join dropped rows without a match on both sides. |
| `nlargest(...)` / `nsmallest(...)` | Only the top- or bottom-ranked rows are represented. |
| `.sample(...)` | The result was computed on a random sample, not the full table. |
| `errors="coerce"` | Values that could not be parsed became nulls instead of raising an error. |
| `resample(...)` | Rows were re-bucketed onto a different time grain. |

This is a pattern list, not a full program analysis: a choice expressed in another way may not be listed.

These appear beside the answer so you can decide whether each choice was right for your question.

---

## Turning the checks off

Set `AGENT_VERIFY=False` or `AGENT_GROUNDING_CHECK=False` in `backend/.env`. Turning verification off saves one round trip per question; it is rarely worth it for an answer you plan to act on.

## Related

- [Execution & sandboxing](execution-and-sandboxing.md): where the code that produces these numbers runs.
- [Task routing & tiers](routing-and-tiers.md): how depth and model size change the loop.
- [Exporting an analysis](../guides/exporting-an-analysis.md): take the exact code that ran with you.
