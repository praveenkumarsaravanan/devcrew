---
name: design-review
description: Design review for scalability, reliability, and cost
---

# Design Review

Review the proposed design for:

1. **Scalability** -- Will this handle 10x current load? What are the bottlenecks?
2. **Reliability** -- What happens when dependencies fail? Are there single points of failure?
3. **Data consistency** -- Are there race conditions? How is eventual consistency handled?
4. **API surface** -- Is the interface minimal and hard to misuse?
5. **Operational readiness** -- How will this be monitored? What alerts are needed? What is the rollback plan?
6. **Cost** -- What are the infrastructure cost implications at current and projected scale?

Provide concrete, specific recommendations. Cite specific components or flows when identifying issues.

When the design is an existing proposal (a document, RFC, plan or artifact someone wrote), activate the `architecture-review` skill and follow its workflow: problem first, asserted vs verified, cons by consequence, the simplest alternatives, and the verdict first. Still cover items 1–6 above, including behaviour at 10x load and the cost at current and projected scale; the skill's Load and Cost checks carry them.
