# Evidence for a UI change

A change with a user interface is shown working end to end before review: run locally, captured, checked for real data, and posted where reviewers look. These steps come from carrying stories through local end-to-end testing with an agent.

## 1. Run it end to end locally

- Run the changed app locally against a **non-production** stage (`<dev-stage>`) with the project's standard local credentials (for example the default cloud profile). Never against production.
- Use **made-up test data only** (see `regulated-data-handling`), and clean it up afterwards.
- When the agent works in a worker, put these steps in the worker's spec so they are not skipped.

## 2. Sign-in without touching the human's credentials

- The agent opens a **separate test browser** (a dedicated profile or a testing build of the browser) on the local app. The human signs in there, never in their everyday browser.
- Save the session outside the repositories, and delete it afterwards.
- Never read, print or record credentials, tokens or cookies.
- A local sign-in error that looks like a bad password can be an expired cloud session of the local backend; refresh the session and restart the backend before suspecting the account.

## 3. Capture

- A PNG screenshot of each key state (empty, filled, error, success), cropped to the form or dialog that changed.
- A short browser-only video (30 to 60 seconds) of the whole flow.
- Save the files outside the repositories and report their paths.

## 4. Check before anything is posted

Look at **every** screenshot and the video yourself before posting: no real tenant or customer names, accounts, emails, identifiers or credentials. If anything real shows, redo the capture with test data.

## 5. Post

- On the ticket: one comment with the screenshots inline, a short list of what each shows and what was tested, and the video attached.
- On each pull request: an evidence comment that links the ticket's screenshots and video and lists the flow tested. When the git host's API takes no file uploads, links are the most an agent can post; tell the human they can drag the files into the PR page.
- Posting needs the human's permission, as any outward action does. A team may give a standing permission for evidence comments only; everything else (other comments, labels, reviews, merges) still needs a yes.
- A standing permission counts only when it is recorded in `.project-context.md` (in a linked worktree without its own file, the main checkout's file, read only; see `memory-management` `references/context-format.md`, Where to Read It), as `ui-evidence-posting: standing`, with who granted it and the date under Notes (see `memory-management`). Without that field, or with `ask`, ask each time. It is revoked by removing the field or setting it to `ask`, or when the human says so in a session; then update the file and ask again from that point. When the field came from the main checkout's file, do not edit it from the worktree: tell the human which file holds it.

## 6. Keep it current

When a later change makes the evidence outdated (old labels or behaviour), post new evidence the same way and say what is outdated. If the agent cannot delete the old comments or attachments, ask the human to.
