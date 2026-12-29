---
description: Draft a new backlog item with LLM-assisted questioning. Also use whenever the user mentions a /draft, for this repo or another, in any phrasing or as a question, before reading anything for it
allowed_args: "[rough description of what you want to build]"
---

You are helping the user create a well-structured backlog item with a phased implementation plan.

## Step 1: Understand the idea

### Check where to draft it

Do this before any investigation. Work out from the meaning of the request, in $ARGUMENTS or the user's messages, whether it is for a different repo. There is no fixed format; these are examples, not patterns to match:

- `/draft in ~/git/other`
- "it sounds like we need some /draft in ~/git/other for this new problem"
- "should this be a ~/git/other /draft ?"

A worktree or another clone of this repo is this repo, not a different one. If you can't tell, compare `git remote get-url origin` in both.

- **A different repo:** hand it off to a new session there, with `<repo>` as its path or the folder name of a clone. Do not `cd` into that repo, read its source, or propose the item yourself.
- **This repo, or no repo named, and this session already did other work before the request:** hand it off to a new session in this repo, with `.` as `<repo>`, before reading anything for it. Do not investigate the codebase or propose the item yourself.
- **Otherwise draft it here** and skip to the next heading. That is when `/draft` is how this session began (including a session a hand-off started, so a hand-off never leads to another), when everything earlier in the session was drafting or filing items (so a session asked for several items creates them all itself), and when the request comes from an `/autopilot` tick (its findings are the substance of the item, and it records the created ids).

To hand it off:

1. Write a prompt for an agent that knows nothing of this conversation. Say what the user wants or what went wrong, why it matters, and the example from this session that prompted it, in the user's terms and at the level of the product. Include any issue, Jira or Slack links.
   - Keep a question a question ("Is this a bug? ..."), so the new session answers it.
   - Leave out how to build it: design options, constraints, approaches "ruled out" and related items you came up with. Do not present your own guesses as facts or as the user's decisions.
   - For a different repo, you have not read it, so leave out source paths and functions too. Include a technical detail only if the user stated it or it is observed evidence, such as an error message or the command that failed.
   - For this repo, you may include evidence this session has **already found**, such as an error, a failing command or the file at fault. Do not read or run anything more to write the prompt.
   - For this repo, the new session may start in a fresh worktree off the default branch. If the request depends on uncommitted or unmerged work, say so and name the branch.
2. Pipe it to assist in the foreground:

   ```
   cat <<'PROMPT' | assist draft --repo <repo> - 2>&1
   The prompt, as markdown
   PROMPT
   ```

   In a web session this previews the prompt and starts nothing until the user approves it. It returns at once, so end your turn; the result arrives as your next message. Approval starts the session. If the user approved with comments, they are edits to the prompt: apply them, then re-run with the edited prompt and `--confirmed`, which starts the session without another preview. Never pass the comments themselves on. If it is rejected, revise the prompt and re-run. If it prints "Draft only", show the prompt in chat and re-run with `--confirmed` once the user agrees. If it reports that no sessions daemon is running and `<repo>` is `.`, draft the item here instead, from the next heading. If it fails for any other reason, report that; do not fall back to creating the item here.

3. Tell the user the new session's id, and skip every remaining step for this item.
4. Return to the work you were doing before the request. If there was none and nothing else is left to draft, run `assist signal done [a<id> ...] 2>&1` with the ids of any items you created in this session, or with no ids.

### Understand the request

If the user provided a description via $ARGUMENTS, use that as a starting point. Otherwise, ask the user what they want to build — do NOT read any codebase files yet. Wait for their response before doing anything else.

Once you have a description (either from $ARGUMENTS or the user's reply), read relevant parts of the codebase to understand the current architecture and patterns as they relate to what's being drafted. Do this investigation yourself — do not delegate it to a sub-agent. You need the context in your own working memory to ask good clarifying questions and design the phases.

If the user asked whether an item is needed and the investigation shows it is not, create nothing: give the answer with its evidence and end your turn. Once the user has nothing further, run `assist signal done 2>&1`.

## Step 2: Ask clarifying questions

Ask 2-4 targeted questions to flesh out the idea. Focus on:

- **Scope**: What exactly should this include? What is out of scope?
- **Done criteria**: What does "done" look like? How will we know it works?
- **Constraints**: Are there existing patterns, APIs, or conventions to follow?
- **Edge cases**: What happens when things go wrong?

Ask one question at a time. Wait for the user's response before asking the next.

If the harness provides a structured question tool, ask each question with it — one question per call, with fixed options and a recommended default where they apply. Only fall back to plain chat text when no such tool exists.

## Step 3: Design the UI change

Read the **Designing a new backlog item's UI change** section of `/design` (`{{skill:design}}`) and follow its Decide and Design and review steps for the story. If it decides the story has no UI change, skip this step. Otherwise its link step applies in Step 4 and its attach step in Step 5.

## Step 4: Compose the item

Compose the item's content, but do not show it to the user yet and do not work out where the review should happen — `propose` decides that in Step 5 and tells you what to do next.

If Step 3 produced a design, link it from the description as `/design` describes.

**Name:** (concise title)
**Type:** story or bug
**Description:** (structured markdown — see below)
**Acceptance Criteria:**

- (specific, testable criteria)

### Writing the description

Descriptions render as markdown in both the terminal (`assist backlog show`) and the web UI, so author them as structured markdown — never a single run-on prose paragraph:

- Use short paragraphs (1-3 sentences each), separated by blank lines.
- Use `##` headings to break longer descriptions into sections (e.g. Background, Goal, Notes).
- Use bullet lists for enumerations and `-`/`1.` lists where they read more clearly than prose.
- Use **bold**, `inline code`, and other inline markdown for emphasis and identifiers.

Keep it scannable. A short item can be a couple of tight paragraphs; a larger one should use headings and lists.

**Plan:**

- Phase 1: (name) — tasks...
- Phase 2: (name) — tasks...

**Manual checks** (only if any): ...

### Phase design rules

**Phases must be vertical slices, not horizontal layers.** Each phase should deliver a thin, working increment of the feature that can be verified end-to-end. Do NOT decompose by architectural layer (e.g. "Phase 1: schema changes", "Phase 2: backend API", "Phase 3: UI"). Instead, each phase should cut through all necessary layers to produce something observable.

Bad (horizontal):

- Phase 1: Add database schema and types
- Phase 2: Build API endpoints
- Phase 3: Create UI components
- Phase 4: Wire everything together

Good (vertical):

- Phase 1: Minimal working feature (hardcoded/simplified) visible end-to-end
- Phase 2: Add real data handling and validation
- Phase 3: Polish edge cases and error states

**Every phase must pass `assist verify` on its own.** Verification includes knip, which fails on unused exports. This makes horizontal slicing mechanically impossible to verify: an API helper, type, or stub added in phase 1 "for phase 2 to use" has no caller yet, so knip flags it and phase 1 cannot complete. Therefore:

- Every export a phase adds must have a caller wired up **in that same phase**.
- Never plan a task like "add X helper/endpoint/type" unless the same phase also includes the task that consumes it.
- If a feature spans backend + UI, each phase carries its slice through both — e.g. "Phase 1: endpoint + UI button that calls it", not "Phase 1: endpoint, Phase 2: button".

Two tests for each phase before proposing the plan:

1. **Observable**: can you answer "does this work?" by running or inspecting the result? If a phase only produces internal plumbing with no observable effect, it's horizontal — restructure it.
2. **Self-contained**: would `assist verify` pass with only this phase's code committed — no unused exports, no dead stubs awaiting a later phase? If not, merge the producer and its consumer into the same phase.

Keep phases small (2-4 tasks each). A typical item should have 2-3 phases.

### Phase dependencies

Each phase waits for the previous one by default. When a phase only needs an earlier phase, not the one right before it, give it `dependsOn` with the earlier phase numbers it needs (e.g. phases 3–5 each building on phase 2 alone get `"dependsOn": [2]`), so independent phases can run side by side. Use `[]` for a phase that needs no earlier phase. Only mark phases independent when they touch different code and neither needs the other's changes; when unsure, leave `dependsOn` out.

### Docs pages belong to Refresh docs

Run `assist config get docs.refreshAfter 2>&1`. If it prints a number, this repo uses **Refresh docs**: docs pages are updated by a separate Refresh docs item after stories ship, and are locked while other items are implemented. In that case:

- Do not add tasks that update docs pages (e.g. `docs/src/content/docs/`, docs screenshots) to any phase.
- Do not add acceptance criteria about docs pages describing the change.
- Config help (`configHelp` entries) and command `--help` text are code, not docs pages — keep them in scope as usual.
- Exception: when the item's subject is the docs site itself (its pages, content, structure or tooling), plan the docs changes as normal.

If it reports the key is not set, plan docs updates as the change needs them.

Manual checks belong to the item, not to a phase: they are one top-level `manualChecks` list, raised only during the `Review` phase. Most items need none — only add a check when it is genuinely difficult to automate (e.g. visual appearance, UX flow, hardware interaction). Do not add a final phase just for end-to-end verification — a `Review` phase is appended to every plan automatically, and authoring one is rejected.

## Step 5: Propose the item

Propose the item and capture the id it prints. Use `propose`, not `assist backlog add` plus `add-phase` — `propose` is the reviewed path for an agent-authored item, and it writes the item and every phase on a single approval:

```
cat <<'JSON' | assist backlog propose --json - 2>&1
{
  "name": "Item name",
  "type": "story",
  "description": "## Background\n\nShort paragraph.\n\n## Goal\n\n- Bullet one\n- Bullet two",
  "acceptanceCriteria": ["criterion 1", "criterion 2"],
  "phases": [
    { "name": "Phase one name", "tasks": ["Task 1", "Task 2"] },
    { "name": "Phase two name", "tasks": ["Task 1"] },
    { "name": "Phase three name", "tasks": ["Task 1"], "dependsOn": [1] }
  ],
  "manualChecks": ["optional check"]
}
JSON
```

The payload is strict JSON — an unknown key is an error. `\n` inside the `description` string is a JSON escape and becomes a real newline, which is what the markdown rendering needs. Each phase needs at least one task; omit `dependsOn` for phases that need the phase before them. Omit `manualChecks` when the item needs none; a `manualChecks` key on a phase is rejected. A phase named `Review` is rejected: the runner appends that phase itself.

Always run `propose` in the foreground. In a web session it opens the preview pane and creates nothing until the user decides: it returns at once, so end your turn and do nothing else — the command's output and exit code arrive as your next message, and a superseded run delivers nothing. To revise the item while its preview is still pending, re-run `propose` with the revised payload; the pane swaps to the new version.

`propose` decides where the item is reviewed and prints what to do next. Follow that instruction; never inspect the environment to work it out yourself:

- **Created** — the item and all of its phases exist and the id is printed. Continue below.
- **Draft only** — it printed the rendered item, wrote nothing, and asked you to re-run with `--confirmed`. Show the rendered item in chat, ask the user if they want to change anything, and iterate until they confirm. Then re-run the same command with `--confirmed` appended to create the item and its phases.
- **Rejected** — the command exits non-zero and prints the reason plus every inline comment with the excerpt it was left on. Do not retry verbatim: address each comment — including ones about the plan — then call `propose` again with the revised payload. Repeat until it is approved.

Note the created item id from the output — you'll pass it to the done signal below.

### Associate an external tracker

If an external tracker was referenced anywhere in the conversation leading to this item — whether in `$ARGUMENTS` or supplied at any point during the discussion — associate it with the created item so downstream sessions have the context. Detect at most **one** tracker:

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

If a Slack thread was referenced anywhere in the conversation leading to this item — a `slack.com` archives/permalink URL (e.g. `https://<workspace>.slack.com/archives/C.../p...`), whether in `$ARGUMENTS` or supplied at any point during the discussion — attach it to the created item so it renders as a linked Slack row in the Activity section:

```
assist backlog add-activity a<id> slack "<permalink>" --url "<permalink>" --title "Item name" 2>&1
```

Use the same permalink verbatim for both the ref and `--url`, and the item's name for `--title`. If no Slack thread was referenced, skip this step.

### Attach the design

If Step 3 published a design artifact, attach it to the created item as `/design` describes. If Step 3 was skipped, skip this step.

Then show the user the item was created. If `propose` printed `Started a backlog run session for a<id>.`, the user chose **Approve & start** and implementation is already running — say so, and do not suggest running it. Otherwise suggest they can run `assist backlog run a<id>` to start implementation.

If the conversation established that more items still need to be drafted, do not signal yet. Draft each remaining item for this repo now, repeating Steps 3 to 5 for it, and hand off each one for another repo as Step 1 describes. Items drafted here do not count as earlier work, so never hand one off to this repo.

Finally, once the last item is created, signal that the drafting task is complete, passing every item id created in this session (a-prefixed, e.g. `a555 a556`):

```
assist signal done a<id> [a<id> ...] 2>&1
```

This ends a wrapping `assist draft --once` session, so run it only once and only after the last item, and it surfaces every created id on the session card; in a plain interactive session it has no effect.
