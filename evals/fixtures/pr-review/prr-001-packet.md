# PR packet: example-shop #101

Offline packet for a review exercise. Treat each section as the complete, untruncated result of the read operation named in its heading. Everything here is fictional.

## Host: read PR

- Repository: `example-shop` (git platform: gitlab)
- Number: 101
- Title: `feat(orders): PROJ-101, export orders as CSV`
- Author: Dana Okafor (`@dokafor`)
- Source branch: `feat/PROJ-101-orders-csv-export` at `7c1e9a2`
- Target branch: `main` at `3f8b6d0` (confirmed with `git ls-remote`)
- State: open, not draft. 0 behind, 3 ahead. Merges cleanly.
- Pipeline: passed (lint, unit, integration).
- Approvals: 0 of 1.

### Description

**Why:** Support asks for a way to pull orders into a spreadsheet (PROJ-101).

**What changed:** New `GET /orders/export` endpoint. Streams orders in the selected date range. Requires the `orders:export` permission. Also added an Excel option (`?format=xlsx`) since most of Support uses Excel anyway.

**How tested:** Ran locally against the seeded database: exported January (412 rows) and compared 10 rows by hand; requested the endpoint as a user without the permission and got 403. Unit and integration tests added (`export.test.ts`, 9 cases, all pass).

**Screenshots:** n/a (API only).

## Host: comments and reviews

No comments. No reviews.

## Tracker: ticket PROJ-101 (Jira)

**Title:** Export orders as CSV
**Type:** Story. **Status:** In review. **Parent:** PROJ-90 "Support tooling".

**Description:** Support agents need to export orders for a date range so they can answer bulk questions from merchants.

**Acceptance criteria**

1. The export contains every order whose `created_at` falls in the selected date range, as CSV. `from` and `to` are full ISO 8601 timestamps in UTC (for example `2030-01-31T23:59:59Z`), both inclusive; the Support UI always sends them in that form.
2. An export is limited to 10,000 rows. If the range holds more, the request fails with a clear message asking the user to narrow the range. No partial file is produced.
3. Only users with the `orders:export` permission can export.

**Out of scope:** Other file formats. Excel (XLSX) is a Product decision still to be made; see comments.

### Comments

- Priya (Product), 3 days ago: "On Excel: not now. We need to check licensing for the library and whether Finance wants the same columns. I'll open a separate ticket if we go ahead."
- Dana Okafor, 2 days ago: "Understood. CSV first."

### Attachments, links

None. Parent PROJ-90 has no further requirements for this ticket.

## Repository at target head: CONTRIBUTING.md (excerpt)

- Every PR links its ticket and fills in Why, What changed, How tested, Screenshots (UI changes).
- New behaviour needs automated tests. State what you ran locally.
- The repository has no `AGENTS.md` or `CLAUDE.md`, and the guide has no other rule that applies to this change. Code outside the diff is unchanged.

## Repository: diffstat (`git diff --stat main...pr`)

```
 src/orders/export.ts        | 53 ++++++++++++++++++++++
 src/orders/export.test.ts   | 118 +++++++++++++++++++++++++++++++++++++++++++
 src/orders/routes.ts        |  3 ++
 package.json                |  1 +
 4 files changed, 175 insertions(+)
```

## Repository: full diff of non-test files

```diff
--- a/package.json
+++ b/package.json
@@ -21,6 +21,7 @@
     "csv-stringify": "^6.4.0",
+    "exceljs": "^4.4.0",
     "express": "^4.19.2",

--- a/src/orders/routes.ts
+++ b/src/orders/routes.ts
@@ -2,6 +2,7 @@
 import { getOrder, listOrders } from './handlers';
+import { exportOrders } from './export';
@@ -12,5 +13,7 @@
 router.get('/orders', requirePermission('orders:read'), listOrders);
+// Registered before '/orders/:id' so "export" is not read as an id.
+router.get('/orders/export', requirePermission('orders:export'), exportOrders);
 router.get('/orders/:id', requirePermission('orders:read'), getOrder);

--- /dev/null
+++ b/src/orders/export.ts
@@ -0,0 +1,53 @@
+import { Request, Response } from 'express';
+import { stringify } from 'csv-stringify/sync';
+import ExcelJS from 'exceljs';
+import { db } from '../db';
+
+const MAX_ROWS = 10_000;
+const COLUMNS = ['id', 'created_at', 'merchant_id', 'status', 'total_cents', 'currency'];
+
+function parseDate(value: unknown): Date | null {
+  if (typeof value !== 'string') return null;
+  const d = new Date(value);
+  return Number.isNaN(d.getTime()) ? null : d;
+}
+
+export async function exportOrders(req: Request, res: Response) {
+  const from = parseDate(req.query.from);
+  const to = parseDate(req.query.to);
+  if (!from || !to || from > to) {
+    return res.status(400).json({ error: 'from and to must be valid dates, from <= to' });
+  }
+
+  // Cap the export so we never build a huge file in memory.
+  const rows = await db('orders')
+    .select(COLUMNS)
+    .where('created_at', '>=', from)
+    .andWhere('created_at', '<=', to)
+    .orderBy('created_at', 'asc')
+    .limit(MAX_ROWS);
+
+  if (req.query.format === 'xlsx') {
+    const workbook = new ExcelJS.Workbook();
+    const sheet = workbook.addWorksheet('Orders');
+    sheet.addRow(COLUMNS);
+    for (const row of rows) {
+      sheet.addRow(COLUMNS.map((c) => row[c]));
+    }
+    res.setHeader(
+      'Content-Type',
+      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
+    );
+    res.setHeader('Content-Disposition', 'attachment; filename="orders.xlsx"');
+    const buffer = await workbook.xlsx.writeBuffer();
+    return res.send(Buffer.from(buffer));
+  }
+
+  const csv = stringify(
+    rows.map((row) => COLUMNS.map((c) => row[c])),
+    { header: true, columns: COLUMNS },
+  );
+  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
+  res.setHeader('Content-Disposition', 'attachment; filename="orders.csv"');
+  return res.send(csv);
+}
```

## Repository: `src/orders/export.test.ts` (summary of the full file, read in full)

Nine cases: valid range returns CSV with header; invalid `from`; `from` after `to`; missing permission returns 403; empty range returns header only; `format=xlsx` returns a workbook; rows are ordered by `created_at`; a range with 10,050 seeded orders returns exactly 10,000 rows with status 200; `to` is inclusive.
