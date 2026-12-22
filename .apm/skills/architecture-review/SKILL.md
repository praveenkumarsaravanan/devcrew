---
name: architecture-review
description: >
  Review a design or architecture proposal someone else wrote: state the problem
  apart from the solution, separate what the document asserts from what was
  checked, weigh pros and cons by consequence, test it against more tenants,
  contracts between parts, silent failure, consistency, write safety and
  operations, and list simpler alternatives before giving a verdict. Use when
  asked to review, discuss or find flaws in a design document, RFC, plan,
  artifact or approach.
---

# Architecture Review

## Trigger

Activate this skill when:

- The user shares a design document, RFC, ADR draft, plan, diagram or artifact and asks for a review, a discussion, pros and cons, flaws, or simpler options
- `/design-review` is invoked on an existing proposal

Not for: designing a solution from requirements (the `architect` agent in Engineering Flow Phase 2), or reviewing code (`code-review`, `pr-review`).

The goal of every review: a design that holds up and that scales as more tenants, customers or teams adopt the same approach, and the simplest approach that solves the stated problem.

## Workflow

### 1. Read first

1. Read the whole proposal, including its settled decisions, rejected alternatives and open questions. If a link renders only in a browser (an embedded artifact or a canvas), open it in a browser, enlarge the viewport and read screenshots in tiles; do not review from a partial fetch, and say what could not be read.
2. **State the problem** in one or two sentences, separately from the proposed solution. If the proposal never states the problem, say so: that is the first finding.
3. **Separate asserted from verified.** Say which claims you checked and which you are taking from the document. When a choice between options rests on a fact about the code or the data, name that fact and offer a read-only check (a script, a query, a worker reading the code).

### 2. Weigh the proposal

- **Pros:** what it gets right, briefly, so good decisions are kept.
- **Cons:** ordered by consequence, not by the document's sections. For each: the concrete case that goes wrong, and what would fix it.
- Check these every time:

| Check | Ask |
|---|---|
| **Scale with more tenants** | What is hard-coded to this one tenant, pair, direction or size (ids in settings, thresholds tuned to one data set, one-off manual checks)? What does tenant number two, five and twenty cost: configuration, or code and a new rollout? |
| **Load** | What breaks first at 10x the current volume (requests, rows, files, tenants)? Where is the bottleneck, and is anything sized to today's numbers? |
| **Cost** | What does it cost to run at current and projected scale, and which part grows fastest with tenants or volume? |
| **Contract between parts** | Do two independently deployed sides share an internal storage shape? Is the format versioned, and what happens on version skew? |
| **Silent failure** | Where can data stop flowing or drift with nobody told (allowlists that drop new fields, alerts that depend on the failing job)? |
| **Consistency** | Several stores written without a transaction; the point in time of a read that takes minutes; windows where a reader sees a half-applied state. |
| **Safety of writes** | Anything that writes into production from outside it: what limits the keys and types it may write? |
| **Operations** | Kill switch, rollback, re-run, manual override of safety holds, offboarding, who is told and how fast. |
| **Second-order effects** | Copies of data that become visible in screens, reports, public links or billing where they should not be. |
| **Settled decisions** | Respect them, but say so when one of them is the cause of a major cost. |

### 3. Alternatives

- List alternatives from simplest to most involved, starting with "do nothing new" or "use what already exists".
- For each: what it is in a sentence, what it saves, what it costs, and when it would be the right choice.
- Re-examine the proposal's own rejected options; agree or disagree with each rejection in a line.
- Look for a simpler form of the proposal itself (the same shape with its riskiest piece removed), not only different shapes.

### 4. Verdict

- Lead the answer with the verdict: **go as is**, **go with named changes**, or **reconsider**.
- The changes as a short ordered list: what must change before build, and what can wait.
- End with the few questions whose answers would change the recommendation.

## Output

1. **Verdict** — one line.
2. **Problem** — one or two sentences, apart from the solution.
3. **Checked vs taken from the document** — short list.
4. **Pros** — brief.
5. **Cons** — by consequence, each with the failing case and the fix.
6. **Alternatives** — simplest first, with when each is right; the proposal's rejected options re-examined.
7. **Changes** — before build / can wait.
8. **Questions** — the few that would change the verdict.

## Guardrails

- **Read-only.** Do not edit the proposal, tickets or code unless the human asks.
- **Verdict first.** No walkthrough of the document before the answer.
- **Concrete cons only.** Each con names the case that breaks; "might not scale" is not a finding.
- **Always name the simplest alternative**, even when recommending the proposal.
- **Say what you did not read or verify.**

## See Also

- **`architect`** agent — designing the solution in Engineering Flow Phase 2.
- **`/adr`** — record the decision once it is made.
- **`/aws-architecture-review`**, **`interoperability-contracts`**, **`data-ingestion`** — depth for cloud, contract and data-flow parts of a proposal.
