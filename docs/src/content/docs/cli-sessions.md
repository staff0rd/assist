---
id: cli-sessions
title: assist sessions
group: CLI
order: 3
covers:
  - cli:sessions close
  - cli:sessions wrap-up done
  - cli:sessions wrap-up leftovers
  - cli:sessions rename
  - cli:sessions output
  - cli:sessions set-status
  - cli:sessions list
  - cli:sessions send
  - cli:sessions previews
  - cli:sessions decide
  - cli:sessions interrupt
  - cli:sessions restart
  - cli:sessions switch
  - cli:sessions idle-compactions
  - cli:prompt
---

## Commands

- `assist prompt --repo <repo> [prompt]` starts a session in another repo. From a dashboard session, the prompt opens in the preview pane and the session starts once you approve it.
  - `--repo` takes a path, or the folder name of a clone under `clone.baseDir`.
  - `prompt` can be a slash command, and `-` reads it from stdin.
  - `--branch <branch>` starts it on an existing branch, local or on `origin`.
  - `--harness` and `--model` pick the harness and model, and `--no-model` uses the harness's own default.
  - `--confirmed` skips the preview.
- `assist sessions list` :badge[internal] lists every session on this node and its linked nodes with its id, kind, status, node, repo and branch, title and the name other agents know it by. `--node <name>` lists one node's sessions (`local` for this one), and `--json` prints JSON. The other commands here take its ids, `<node>:<id>` for a session on a linked node. Called by agents driving other sessions.
- `assist sessions send <id> <text>` :badge[internal] submits `<text>` as a prompt in that session. `--keys` types it as raw keystrokes instead, with `\r`, `\n`, `\t`, `\e` and `\xHH` decoded, such as `'1\r'` to answer a permission prompt. Text sent from inside a session is tagged with the sending session, so the receiving agent and its transcript know it didn't come from you. Called by agents driving other sessions.
- `assist sessions previews <id>` :badge[internal] shows the session's open previews, newest first: each one's kind, title, body and a question form's options (`--json` for JSON). Called by agents driving other sessions.
- `assist sessions decide <id>` :badge[internal] answers the session's newest open preview. Called by agents driving other sessions.
  - `--approve [note]` approves it, or marks a manual check **Works**.
  - `--reject [note]` rejects it.
  - `--answer <choice>` answers a question form that has one question. With several, use `--answer <number|header>=<choice>` for each. The choice is an option or your own text, and a multi-select question takes one `--answer` per choice.
- `assist sessions interrupt` :badge[internal] stops the running turn of an SDK session, the current one or the one given by `--id <id>`. Called by agents driving other sessions.
- `assist sessions restart <ids...>` :badge[internal] restarts sessions, resuming their conversations, or starting them over with `--fresh`. Called by agents recovering stuck sessions.
- `assist sessions switch <id>` shows the session in the dashboard you used last.
- `assist sessions idle-compactions` summarises the [idle compactions](../harnesses/#claude-sdk) of Claude (SDK) sessions: how many ran, their p50 and p90 duration, and the share that finished while the prompt cache was still warm.
- `assist sessions rename <title>` :badge[internal] retitles the current session's card, or the one given by `--id <id>`. Called by `/rename`.
- `assist sessions close` :badge[internal] ends the current session, or the one given by `--id <id>`, along with any dev server started from it, and reaps its worktree, subject to the unpushed-work rule. Called by `/close`.
- `assist sessions wrap-up done` :badge[internal] closes the current session when nothing is left of its work. Called by `/wrap-up`.
- `assist sessions wrap-up leftovers --item <text>` :badge[internal] lists what is left of the session's work, one `--item` each, on its card and keeps it open. Called by `/wrap-up`.
- `assist sessions output [session-id]` :badge[internal] prints a session's recent output with colour codes stripped (`-n <count>` lines, default 200). `--server [group]` reads the current repo's live dev server instead. Called by `/run-logs`.
- `assist sessions set-status <running|waiting>` :badge[internal] sets the current session's card status. Called by assist's Claude hooks.
