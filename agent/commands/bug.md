---
description: File a bug with reproduction steps, expected and actual behavior. Also use whenever the user mentions a /bug, for this repo or another, in any phrasing or as a question, before reading anything for it
allowed_args: "[short description of the bug]"
---

You are helping the user file a bug report as a backlog item. Your goal is to extract the minimum information needed: what happens, what should happen, and how to reproduce it.

## Step 1: Understand the bug

### Check where to file it

Do this before any investigation. Work out from the meaning of the request, in $ARGUMENTS or the user's messages, whether it is for a different repo. There is no fixed format; these are examples, not patterns to match:

- `/bug in ~/git/other`
- "we should raise a /bug in ~/git/other for this"
- "is this a ~/git/other /bug ?"

A worktree or another clone of this repo is this repo, not a different one. If you can't tell, compare `git remote get-url origin` in both.

- **A different repo:** hand it off to a new session there, with `<repo>` as its path or the folder name of a clone. Do not `cd` into that repo, read its source, or propose the item yourself.
- **This repo, or no repo named, and this session already did other work before the request:** hand it off to a new session in this repo, with `.` as `<repo>`, before reading anything for it. Do not investigate the codebase or propose the item yourself.
- **Otherwise file it here** and skip to the next heading. That is when `/bug` is how this session began (including a session a hand-off started, so a hand-off never leads to another), when everything earlier in the session was drafting or filing items (so a session asked for several items creates them all itself), and when the request comes from an `/autopilot` tick (its findings are the substance of the item, and it records the created ids).

To hand it off:

1. Write a prompt for an agent that knows nothing of this conversation. Say what the user wants or what went wrong, why it matters, and the example from this session that prompted it, in the user's terms and at the level of the product. Include any issue, Jira or Slack links.
   - Keep a question a question ("Is this a bug? ..."), so the new session answers it.
   - Leave out how to build it: design options, constraints, approaches "ruled out" and related items you came up with. Do not present your own guesses as facts or as the user's decisions.
   - For a different repo, you have not read it, so leave out source paths and functions too. Include a technical detail only if the user stated it or it is observed evidence, such as an error message or the command that failed.
   - For this repo, you may include evidence this session has **already found**, such as an error, a failing command or the file at fault. Do not read or run anything more to write the prompt.
   - For this repo, the new session may start in a fresh worktree off the default branch. If the request depends on uncommitted or unmerged work, say so and name the branch.
2. Pipe it to assist in the foreground:

   ```
   cat <<'PROMPT' | assist bug --repo <repo> - 2>&1
   The prompt, as markdown
   PROMPT
   ```

   In a web session this previews the prompt and starts nothing until the user approves it. It returns at once, so end your turn; the result arrives as your next message. Approval starts the session. If the user approved with comments, they are edits to the prompt: apply them, then re-run with the edited prompt and `--confirmed`, which starts the session without another preview. Never pass the comments themselves on. If it is rejected, revise the prompt and re-run. If it prints "Draft only", show the prompt in chat and re-run with `--confirmed` once the user agrees. If it reports that no sessions daemon is running and `<repo>` is `.`, file the bug here instead, from the next heading. If it fails for any other reason, report that; do not fall back to creating the item here.

3. Tell the user the new session's id, and skip every remaining step for this item.
4. Return to the work you were doing before the request. If there was none and nothing else is left to file, run `assist signal done [a<id> ...] 2>&1` with the ids of any items you created in this session, or with no ids.

### Understand the report

If the user provided a description via $ARGUMENTS, use that as a starting point. Otherwise, ask what's going wrong.

## Step 2: Gather details

Ask short, targeted questions one at a time to fill in any gaps. You need three things:

1. **Reproduction steps** — what does the user do to trigger the bug?
2. **Expected behavior** — what should happen?
3. **Actual behavior** — what happens instead?

Before asking the user about existing functionality — how a feature currently works, what a command does, where something lives — investigate the codebase first and answer it yourself. Do this investigation yourself — do not delegate it to a sub-agent; you need the context in your own working memory to write an accurate bug report. Only ask the user about things the code can't tell you (their intent, what they observed, how to reproduce it).

Skip questions the user has already answered. Stop asking as soon as you have enough to write a clear bug report — don't over-interrogate.

### If it is not a bug

If the investigation shows there is no bug, file nothing: give the answer with its evidence and end your turn. Once the user has nothing further, run `assist signal done 2>&1`.

### Restore service first

If the investigation finds an active outage — the bug is breaking released builds, shared data or other users' sessions right now — stop gathering details and restore service before composing or filing anything. Tell the user what is down, propose the smallest action that restores it (e.g. a fix-forward release or a config revert, never a destructive rollback of shared data), and get their sign-off with `assist ask` before taking it. Once service is restored, return here and file the bug, recording the outage and the restoring action in the description. Run nothing through a build known to be broken, `propose` included.

## Step 3: Design the UI change

Read the **Designing a new backlog item's UI change** section of `/design` (`{{skill:design}}`) and follow its Decide and Design and review steps for the fix. If it decides the fix has no UI change, skip this step. Otherwise its link step applies in Step 4 and its attach step in Step 5.

## Step 4: Compose the bug report

Compose the bug report's content, but do not show it to the user yet and do not work out where the review should happen — `propose` decides that in Step 5 and tells you what to do next.

If Step 3 produced a design, link it from the description as `/design` describes.

**Name:** (concise title)
**Type:** bug
**Description:**
**Repro:** (numbered steps)
**Expected:** ...
**Actual:** ...

**Acceptance Criteria:**

- (conditions that confirm the bug is fixed)

**Plan:** (optional phases)

- Phase 1: (name) — tasks...

Phases go in the plan, never in the acceptance criteria — an acceptance criterion that reads as a phase (e.g. `Phase 1: ...`) is rejected by `propose`.

- If the user said how to split or sequence the fix (e.g. "make phase 1 do X"), author those phases as they asked.
- Otherwise, author phases only when your investigation makes the fix clear — you know which code changes and how. Keep them to vertical slices that each pass `assist verify` on their own (usually one phase for a bug).
- If the fix is not clear, leave the plan empty; the implementer will determine how to fix it.

Do not author a `Review` phase — the runner appends it to every plan, and `propose` rejects one.

### Writing the description

The description renders as markdown in both the terminal (`assist backlog show`) and the web UI, so author it as structured markdown — never a single run-on prose paragraph. Use bold section labels or `##` headings, a numbered list for the repro steps, and short paragraphs for Expected/Actual:

```markdown
**Repro:**

1. Step one
2. Step two

**Expected:** what should happen.

**Actual:** what happens instead.
```

## Step 5: Propose the item

Propose the item and capture the id it prints. Use `propose`, not `assist backlog add` — `propose` is the reviewed path for an agent-authored item:

```
cat <<'JSON' | assist backlog propose --json - 2>&1
{
  "name": "Bug title",
  "type": "bug",
  "description": "**Repro:**\n\n1. ...\n2. ...\n\n**Expected:** ...\n\n**Actual:** ...",
  "acceptanceCriteria": ["criterion 1", "criterion 2"],
  "phases": [
    { "name": "Phase one name", "tasks": ["Task 1", "Task 2"] }
  ],
  "manualChecks": ["optional check"]
}
JSON
```

Omit `phases` when you are not authoring a plan. Each phase needs at least one task. Manual checks belong to the item, not to a phase: give a top-level `manualChecks` list, raised only during the `Review` phase, and only for checks genuinely hard to automate — otherwise omit it.

The payload is strict JSON — an unknown key is an error. `\n` inside the `description` string is a JSON escape and becomes a real newline, which is what the markdown rendering needs.

Always run `propose` in the foreground. In a web session it opens the preview pane and creates nothing until the user decides: it returns at once, so end your turn and do nothing else — the command's output and exit code arrive as your next message, and a superseded run delivers nothing. To revise the report while its preview is still pending, re-run `propose` with the revised payload; the pane swaps to the new version.

`propose` decides where the bug report is reviewed and prints what to do next. Follow that instruction; never inspect the environment to work it out yourself:

- **Created** — the item exists and its id is printed. Continue below.
- **Draft only** — it printed the rendered bug report, wrote nothing, and asked you to re-run with `--confirmed`. Show the rendered report in chat, ask the user if they want to change anything, and iterate until they confirm. Then re-run the same command with `--confirmed` appended to create the item.
- **Rejected** — the command exits non-zero and prints the reason plus every inline comment with the excerpt it was left on. Do not retry verbatim: address each comment, then call `propose` again with the revised payload. Repeat until it is approved.

Note the created item id from the output — you'll pass it to the done signal below.

### Associate an external tracker

If an external tracker was referenced anywhere in the conversation leading to this bug — whether in `$ARGUMENTS` or supplied at any point during the discussion — associate it with the created item so downstream sessions have the context. Detect at most **one** tracker:

- A **Jira** issue — a bare key (`PROJ-123`) or an Atlassian browse URL (`https://<site>.atlassian.net/browse/PROJ-123`):

  ```
  assist backlog associate-jira a<id> "<key-or-url>" 2>&1
  ```

- A **GitHub** issue — `owner/repo#number` shorthand or a `https://github.com/owner/repo/issues/N` URL:

  ```
  assist backlog associate-github a<id> "<issue-or-url>" 2>&1
  ```

Only one external tracker can be set per item (associating one clears the other), so run at most one of these. If no tracker was referenced, skip this step. If the association command reports an error (malformed reference, issue not found), relay it to the user but do not treat it as fatal — the item was still created successfully.

### Attach a referenced Slack thread

If a Slack thread was referenced anywhere in the conversation leading to this bug — a `slack.com` archives/permalink URL (e.g. `https://<workspace>.slack.com/archives/C.../p...`), whether in `$ARGUMENTS` or supplied at any point during the discussion — attach it to the created item so it renders as a linked Slack row in the Activity section:

```
assist backlog add-activity a<id> slack "<permalink>" --url "<permalink>" --title "Bug title" 2>&1
```

Use the same permalink verbatim for both the ref and `--url`, and the item's name for `--title`. If no Slack thread was referenced, skip this step.

### Attach the design

If Step 3 published a design artifact, attach it to the created item as `/design` describes. If Step 3 was skipped, skip this step.

Then show the user the item was created. If `propose` printed `Started a backlog run session for a<id>.`, the user chose **Approve & start** and implementation is already running — say so, and do not suggest running it. Otherwise suggest they can run `assist backlog run a<id>` to start implementation.

If the conversation established that more items still need to be filed, do not signal yet. Create each remaining item for this repo now, repeating Steps 3 to 5 for it, and hand off each one for another repo as Step 1 describes. Items filed here do not count as earlier work, so never hand one off to this repo.

Finally, once the last item is created, signal that the bug-filing task is complete, passing every item id created in this session (a-prefixed, e.g. `a555 a556`):

```
assist signal done a<id> [a<id> ...] 2>&1
```

This ends a wrapping `assist bug --once` session, so run it only once and only after the last item, and it surfaces every created id on the session card; in a plain interactive session it has no effect.
