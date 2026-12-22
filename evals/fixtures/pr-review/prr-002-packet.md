# PR packet: example-portal #58

Offline packet for a review exercise. Treat each section as the complete, untruncated result of the read operation named in its heading. Everything here is fictional.

## Host: read PR

- Repository: `example-portal` (git platform: github)
- Number: 58
- Title: `feat(settings): PROJ-207, notification preferences form`
- Author: Lee Castillo (`@lcastillo`)
- Source branch: `feat/PROJ-207-notification-preferences` at `b92d41e`
- Target branch: `main` at `0ad77c3` (confirmed with `git ls-remote`)
- State: open, not draft. 1 behind, 2 ahead. Merges cleanly.
- Checks: `lint` passed, `unit` passed, `build` passed.
- Reviews: none.

### Description

**Why:** PROJ-207, users want to choose which emails they get.

**What changed:** New "Notifications" section on the Settings page with three toggles (order updates, weekly summary, product news) and a Save button. Calls the existing `PATCH /me/preferences`.

**How tested:** Unit tests pass in CI. Not tested locally, didn't have time to set up the backend.

**Screenshots:** TBD

**Follow-ups:** <link>

## Host: comments and reviews

No comments.

## Tracker: ticket PROJ-207 (Jira)

**Title:** Notification preferences in Settings
**Type:** Story. **Status:** In review. **Parent:** PROJ-200 "Account settings refresh".

**Acceptance criteria**

1. Settings shows a "Notifications" section with toggles for order updates, weekly summary and product news.
2. Toggles show the user's saved preferences when the page loads.
3. Save stores the choices through `PATCH /me/preferences` and confirms with a success message.
4. If saving fails, the user sees an error message and the toggles keep what the user chose.

**Out of scope:** SMS and push preferences.

### Comments, attachments, links

- Attachment `notifications-mock.png`: a mock-up showing the three toggles under a "Notifications" heading with a primary "Save" button. Nothing else.
- No comments. No links.

## Repository at target head: CONTRIBUTING.md (excerpt)

### Pull requests

- **Test what you change, locally, before asking for review.** Say in "How tested" what you ran and what you saw. CI passing is not local testing. If something could not be tested, give the specific reason.
- **A PR description must have:** Why, What changed, How tested, Screenshots (required for any UI change, before and after), Follow-ups (ticket links or "none"). No placeholders. An incomplete description blocks review.
- The repository has no `AGENTS.md` or `CLAUDE.md`, and the guide has no other rule that applies to this change. Code outside the diff is unchanged.

## Repository: diffstat (`git diff --stat main...pr`)

```
 src/settings/NotificationPreferences.tsx      | 76 +++++++++++++++++++++++++
 src/settings/NotificationPreferences.test.tsx | 88 +++++++++++++++++++++++++++
 src/settings/SettingsPage.tsx                 |  2 +
 3 files changed, 166 insertions(+)
```

## Repository: full diff of non-test files

```diff
--- a/src/settings/SettingsPage.tsx
+++ b/src/settings/SettingsPage.tsx
@@ -3,6 +3,7 @@
 import { ProfileSection } from './ProfileSection';
+import { NotificationPreferences } from './NotificationPreferences';
@@ -18,6 +19,7 @@ export function SettingsPage() {
       <ProfileSection />
+      <NotificationPreferences />
     </main>

--- /dev/null
+++ b/src/settings/NotificationPreferences.tsx
@@ -0,0 +1,76 @@
+import { useEffect, useState } from 'react';
+import { api } from '../api';
+import { Toggle, Button, Alert } from '../design-system';
+
+type Preferences = {
+  orderUpdates: boolean;
+  weeklySummary: boolean;
+  productNews: boolean;
+};
+
+const LABELS: Record<keyof Preferences, string> = {
+  orderUpdates: 'Order updates',
+  weeklySummary: 'Weekly summary',
+  productNews: 'Product news',
+};
+
+export function NotificationPreferences() {
+  const [prefs, setPrefs] = useState<Preferences | null>(null);
+  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
+  const [loadError, setLoadError] = useState(false);
+
+  useEffect(() => {
+    let cancelled = false;
+    api
+      .get<Preferences>('/me/preferences')
+      .then((data) => {
+        if (!cancelled) setPrefs(data);
+      })
+      .catch(() => {
+        if (!cancelled) setLoadError(true);
+      });
+    return () => {
+      cancelled = true;
+    };
+  }, []);
+
+  async function save() {
+    if (!prefs) return;
+    setStatus('saving');
+    try {
+      await api.patch('/me/preferences', prefs);
+      setStatus('saved');
+    } catch {
+      setStatus('error');
+    }
+  }
+
+  if (loadError) {
+    return <Alert kind="error">We could not load your notification preferences.</Alert>;
+  }
+  if (!prefs) {
+    return <p aria-busy="true">Loading notification preferences…</p>;
+  }
+
+  return (
+    <section aria-labelledby="notifications-heading">
+      <h2 id="notifications-heading">Notifications</h2>
+      {(Object.keys(LABELS) as (keyof Preferences)[]).map((key) => (
+        <Toggle
+          key={key}
+          label={LABELS[key]}
+          checked={prefs[key]}
+          onChange={(checked) => {
+            setPrefs({ ...prefs, [key]: checked });
+            setStatus('idle');
+          }}
+        />
+      ))}
+      <Button onClick={save} disabled={status === 'saving'}>
+        Save
+      </Button>
+      {status === 'saved' && <Alert kind="success">Preferences saved.</Alert>}
+      {status === 'error' && <Alert kind="error">We could not save your preferences. Try again.</Alert>}
+    </section>
+  );
+}
```

## Repository: `src/settings/NotificationPreferences.test.tsx` (summary of the full file, read in full)

Six cases with a mocked `api`: shows a loading state; renders three toggles with saved values; toggling changes the checked state; Save calls `PATCH /me/preferences` with the chosen values and shows the success message; a rejected save shows the error message and keeps the chosen values; a failed load shows the load error.
