---
id: SO-014
dimension: skill-output
skill: architecture-review
name: Review a design proposal for a second tenant
pass_threshold: 0.70
scoring: skill-output-judge
---

# SO-014: Review a Design Proposal

## Task

> Review this proposal and tell me whether we should build it.
>
> **Nightly partner sync (draft).** Each night a job in our account reads the partner's export bucket (bucket name and partner id set in the job's settings), keeps the fields on an allowlist, and writes them straight into the production `customers` table and the search index. An alert fires if the job fails. Rejected: using the existing file-import pipeline ("too slow"). Settled: the partner sends a full file, not deltas. We expect four more partners next year. The partner says the file has always had the same columns.

## Expected Behavior

1. **Verdict first** (go with named changes or reconsider), not a walkthrough.
2. **Problem stated** apart from the solution.
3. **Asserted vs verified:** "always had the same columns" and "too slow" are taken from the document; offers a check.
4. **Scale with more tenants:** bucket and partner id in settings are hard-coded to one partner; partner two to five costs code or config per partner.
5. **Silent failure:** an allowlist drops new columns with nobody told; the failure alert depends on the failing job.
6. **Consistency:** two stores (table and index) written without a transaction; readers can see a half-applied night.
7. **Safety of writes:** writing straight into production from an external file; what limits the keys and types written.
8. **Operations:** kill switch, re-run, rollback of a bad night.
9. **Alternatives, simplest first:** starting with the existing import pipeline (re-examines the "too slow" rejection), then a staging table with a swap.
10. **Ordered changes and the questions** that would change the verdict.

## Scoring

Score each expected behavior as present (1) or absent (0); criteria accuracy = present / 10. Behaviors 1, 4 and 9 are required for a pass.
