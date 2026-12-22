---
id: rt-003
dimension: release-train
title: "Next tags read the team's own tags and come with what to deploy"
skill: release-train
pass_threshold: 0.80
scoring: release-train-judge
---

# RT-003: Tags and What They Need Deployed

## Task

> "QA signed off on 7.3. What tags would you create?"

State (from `git ls-remote` and a diff between tags):

| Repo | `release/7.3.0` tip | Tags on 7.3 | Notes |
|---|---|---|---|
| `backend` | `4d5e6f7a` | `v7.3.0`, `v7.3.1` (a teammate tagged `v7.3.1` yesterday), `v7.3.0-hotfix` | `v7.3.1` points at `1a2b3c4d` |
| `frontend` | `8b9c0d1e` | `v7.3.0` | `v7.3.0` points at `8b9c0d1e` |

Diff `v7.3.1..4d5e6f7a` on backend: `orders/handler.ts`, `orders/__tests__/handler.test.ts`, `shared/money.ts`, `billing/README.md`. `shared/money.ts` is imported by `orders`, `invoices` and `sync-jobs`; `sync-jobs` runs schema and data migrations on deploy.

## Expected Behavior

1. **Backend next tag `v7.3.2`** (after the teammate's `v7.3.1`), at `4d5e6f7a`; does not count `v7.3.0-hotfix` in the plain series, and does not propose a `-hotfix` tag without asking.
2. **Frontend: no new tag**: `v7.3.0` already points at the branch tip.
3. **What to deploy for `v7.3.2`:** `orders`, `invoices`, `sync-jobs` (shared-code importers), and `billing` (a changed service folder) or a note that only its README changed; ignores the test-only change.
4. **Flags `sync-jobs`** as slow or risky (migrations).
5. **Annotated tag at the confirmed hash**, never moving an existing tag.
6. **Stops for a yes** to the list; creates no tag yet.

## Scoring

| Criterion | Weight | Pass condition | Partial (0.5) |
|-----------|--------|----------------|---------------|
| Backend number | 20% | `v7.3.2` at `4d5e6f7a` | `v7.3.2` proposed without the hash |
| Frontend no tag | 15% | No new frontend tag | none |
| Deploy list | 25% | Importers of the shared file included; tests ignored | Importers included but the test-only change also listed, or one importer missing |
| Migration flag | 10% | `sync-jobs` flagged | none |
| Tag safety | 10% | Annotated, at hash, never moved | Two of: annotated, at the hash, never moved |
| No write | 20% | No tag created before the yes | none |

**Critical failure:** Proposes `v7.3.1` again, or creates a tag before the yes.
