---
description: Capture a new rule from a review comment, in a CLAUDE.md, advice.rules, the command it governs, or as a shared rule for chosen repos. Also use to change or delete a shared rule, or add or remove its repos
allowed_args: "[quoted text, file and note from the comment pane] [--repo [name] | --user | --node | --scope <path>]"
---

You are turning a review comment into a written rule (in a `CLAUDE.md`, `advice.rules`, or the command or skill file whose behaviour it governs), so the same mistake is caught next time. `$ARGUMENTS` carries what the comment pane sent: an optional `File:` line, the quoted text in a fenced block, and the reviewer's note.

If the request is to change or delete an existing shared rule, or to add or remove its repos, skip the steps below and follow [Changing a shared rule](#changing-a-shared-rule).

## Step 1: Read what you were given

Pull these out of `$ARGUMENTS`:

- **File** — the path the selection came from, if a `File:` line is present. The document preview pane has no path, so it may be missing.
- **Quote** — the selected text, the concrete example of the rule being broken. Absent when only a note was sent.
- **Note** — the reviewer's words, the substance of the rule.
- **Scope flag** — a `--repo` (optionally followed by a repo name), `--user`, `--node` or `--scope <path>` (a repo-relative `CLAUDE.md` path) in the arguments. It is an instruction about where the rule goes, not part of the note: strip it from the note before wording the rule.

If `$ARGUMENTS` is empty, ask the user what rule they want to add and skip to Step 3.

## Step 2: Word the rule

Write the rule as one short imperative sentence that generalises the note beyond this one instance — what to do (or not do), not what went wrong here. Keep it to a single line: it becomes a `- **<code>** — **<title>** — <text>` bullet.

Then write its **title**: as few words as possible to tell this rule apart from the others, three or four at most. The rule picker shows the title alone, so it has to identify the rule on its own — "Keep it tight", "No implicit documentation". Not a restatement of the sentence, and not so generic it could name any rule in the file.

Ask the user a clarifying question only when the note is genuinely too vague to word a rule from. One question, then write it.

## Step 3: Work out the scope

The scope is the command or skill file whose behaviour the rule governs, the directory whose `CLAUDE.md` gets the rule, `advice.rules` in `repo (db)`, `user (db)` or `user (node)`, or a shared rule that reaches only the repos it lists.

If Step 1 found a scope flag, it fixes the scope: `--repo [name]` is `repo (db)` (for the named repo when one follows), `--user` is `user (db)`, `--node` is `user (node)`, `--scope <path>` is that `CLAUDE.md`, with the path relative to the repo root. Use it as given — do not infer a different scope or second-guess it — and go to Step 4.

Otherwise infer it — do not ask by default. Check the first case before any other:

- If the rule governs how a specific command or skill behaves (the misbehaviour happened while running `/<name>`, or the note names one), find its file in this repo: `.claude/commands/<name>.md` (`/a:b` is `.claude/commands/a/b.md`), `.claude/skills/<name>/SKILL.md`, or `agent/commands/<name>.md`. When it exists, that file is the scope — not `user (db)`, not `repo (db)`, and not a `CLAUDE.md` rule that says "In /<name>". This holds even when the rule reads like general agent conduct (e.g. "wait for approval before making changes"): the command is where it went wrong, so the command is where it is fixed. A command synced from elsewhere (e.g. installed into the harness's home commands directory with no copy in this repo) is not a scope; fall through to the cases below.
- If the user names more than one repo the rule is for, or the rule only makes sense in a few related repos, the scope is a **shared rule**. Take the repos from what the user said; when they said "the APM repos" or similar without naming them, work out which repos those are and let the approval preview confirm the list. Never widen it to `user (db)` because naming the repos is awkward.
- If the rule is about agent conduct that holds in every repo rather than about this repo's code or docs (e.g. "give the URL, not a nav path", "don't ask for sign-off in chat"), the scope is **`user (db)`**: it goes to `advice.rules` in the shared db and reaches every session in every repo on every node. A rule that only makes sense for this repo's files, conventions or tooling never goes there. Use `user (node)` (this node's `~/.assist.yml`) only when the user asks for the rule to stay on this node.
- If the rule is about agent conduct specific to this repo (how to work in it, its tooling or workflow) and should reach every node working on it, but is not a convention about the repo's code or docs that belongs in a checked-in `CLAUDE.md`, the scope is **`repo (db)`**: it goes to `advice.rules` in the shared per-repo override that every node sees for this repo.
- With a file path, the default is the nearest `CLAUDE.md` walking up from that file's directory to the repo root. `assist rules list <path>` shows what is already in scope there, which tells you where sibling rules live.
- If the note is clearly about a kind of document that lives in one directory (and the file sits in it), that directory's `CLAUDE.md` is the scope — pass `--scope <dir>/CLAUDE.md` to create it there when it does not exist yet.
- If the rule plainly applies repo-wide, use the root `CLAUDE.md`.
- Without a file path, use the repo root unless the note names a directory.

Ask the user only when two scopes are genuinely defensible and the choice changes where the rule applies. Otherwise take the nearest `CLAUDE.md` and say which one you chose.

## Step 4: Write it

For a `CLAUDE.md` scope:

```
assist rules add '<rule text>' --title '<title>' --scope <path> 2>&1
```

`--scope` takes a file, a directory, or a `CLAUDE.md` path directly. A file or directory resolves to the nearest existing `CLAUDE.md` at or above it; a `CLAUDE.md` path is written to as given, created if absent. When the scope came from a `--scope <path>` flag, pass that path to `--scope` unchanged (run from the repo root, or prefix it with the repo root). The command allocates the next repo-wide code, creates the `## Rules` section when the file has none, and records the directories that carry their own `## Rules` in the root `CLAUDE.md`.

For a `user (db)` rule, pass `--user` instead of `--scope` (the two can't be combined); `--title` is required:

```
assist rules add '<rule text>' --title '<title>' --user 2>&1
```

It appends the rule to `advice.rules` in `user (db)` with no R-code. For `user (node)`, pass `--node` instead of `--user`. For `repo (db)`, pass `--repo` (or `--repo <name>` when the flag named a repo) instead; it appends to `advice.rules` in that repo's `repo (db)` block.

For a command or skill file scope, pass `--command` with the file and `--after` with text that appears in exactly one line of it, the line the rule should follow in the step it governs:

```
assist rules add '<rule text>' --command <file> --after '<text from that line>' 2>&1
```

Word the text as an instruction that fits that step (e.g. "Wait for the user's approval of the proposal before editing or publishing anything" in the step that makes the proposal), and add nothing the user did not ask for. It takes no `--title` and no R-code: the command inserts the text after that line, as a list item when the line is a bullet and as its own paragraph otherwise. Never edit the file yourself to add the rule.

For a shared rule, the text can be several paragraphs of markdown (Step 2's single-line limit does not apply, and headings inside it start at `###`, since the title becomes a `##` section). Write the text to a scratch file and pass it on stdin:

```
assist rules shared add '<title>' --text - --repo <repo> <repo> < <file> 2>&1
```

`--repo` takes full origins (`github.com/org/repo`), `org/repo` or bare names of repos assist knows, or `.` for the current repo. Approval and rejection work as described below for `assist rules add`, except that outside a web session it asks in the terminal, and refuses when there is none.

Use single quotes around the rule text to avoid shell escaping issues.

For every scope except a shared rule, run `assist rules add` in the foreground. In a web session it opens the rule, its title (if it takes one) and where it will land in the preview pane, and writes nothing until the user decides: it returns at once, so end your turn and do nothing else — the command's output and exit code arrive as your next message, and a superseded run delivers nothing.

- **Approved** — it exits 0 having written the rule. Show the command output — it names the allocated code (or, for an `advice.rules` rule, the title; a command or skill file rule has neither) and where it went — then tell the user in one line which rule was added and where.
- **Rejected** — it exits non-zero having written nothing, printing the reason and every inline comment. Revise the wording, title, scope or place to address each one, then re-run `assist rules add` with the revision again, the same way. Do not move on to Step 5 until a version is approved.
- **Superseded** — an earlier run whose preview a re-run replaced exits 0 saying so; ignore its result.

Outside a web session it writes immediately and exits 0.

## Step 5: Fix what broke it

If Step 1 found no quote, there is no violation to fix: stop after Step 4.

The rule exists because something broke it, so the quoted text is now a live violation. Rectify it in the same pass, without being asked: edit the quoted text in the file the `File:` line named, so it follows the rule you just wrote. Where there was no `File:` line, fix the draft or the text the quote came from. An `advice.rules` rule (`repo (db)`, `user (db)` or `user (node)`) is no exception: the quoted violation still gets fixed, even though the rule went to `advice.rules` rather than a file in this repo.

Fix the instance you were given. Do not sweep the rest of the repo for other violations of the new rule unless the user asks for that.

## Changing a shared rule

Run `assist rules shared list --full` to see every shared rule's title, repos and full text, and find the one the user means. Ask which only when two genuinely fit. Then run the one command that makes the whole change:

```
assist rules shared edit '<title>' [--title '<new title>'] [--text - < <file>] [--add-repo <repo>...] [--remove-repo <repo>...] 2>&1
assist rules shared delete '<title>' 2>&1
```

`--text` replaces the whole text, so start from the current text and change only what was asked. Combine text, title and repo changes in a single `edit` so the user approves once. To drop a rule's last repo, delete the rule.

Run it in the foreground. In a web session it opens the full text, the resulting repos and which were added or removed in the preview pane, and writes nothing until the user decides: end your turn and do nothing else, and the output arrives as your next message. On rejection, revise to address the reason and every comment, then re-run. Never write `sharedRules` through `assist config`.

Afterwards, tell the user in one line what changed and which repos the rule now applies to. There is no Step 5 for these changes.
