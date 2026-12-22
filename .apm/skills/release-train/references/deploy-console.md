# Driving a signed-in deploy console

When the team's `<ci-dashboard>` has no API the agent can use, and works only in a browser window the human signed in to, drive that window with the harness's UI automation (accessibility tree and clicks). These rules come from running a release train that way.

## Access

- Use the human's signed-in window. Plain HTTP gets only the empty app shell.
- Never read tokens or cookies out of the browser, and never sign in. If the window is missing or shows a sign-in page, stop and tell the human.
- The screen must stay unlocked for UI automation to see the window. Say so before a long run.
- Do not query broadly (for example every element named "tab"): browser tab titles can contain private links. Read only the page content.

## Before every click

- **Check the selected environment.** Read which environment tab is selected (`tab (selected) <env>`) before every Start, and click the tab first if needed. A deep link with `?stage=<env>` may not select it after a console update.
- **Take a fresh snapshot.** Element numbers change after every click or reload; find elements by their text, never by a remembered number.
- Only the confirmed cards and refs on the allowed environment. Never press Start, Stop or Sign out, or change a ref, anywhere else unless the human says so for that run.

## Cards, refs and runs

- Saving a ref does not start a run; after setting a ref field, press its Save button, re-read the value, then press Start.
- Two cards can share one saved ref field; saving it on one changes the other. Pick the field by the card it sits under.
- The commit on a card can be the pipeline's own source; the run log ("Deploying <ref> (<sha>) to <env>") shows what is really deployed.
- A Start button can open a settings dialog (browser, tags, workers, retries, video, build version). Set it as agreed and re-read it before the dialog's Start.
- Re-read the console's layout before each release: it can change between releases without any release branch or tag.

## Timing

- Note typical run times per pipeline and the failure signature of common outages (for example a registry outage failing within a minute in an init step), so a re-check is scheduled at a sensible time.
