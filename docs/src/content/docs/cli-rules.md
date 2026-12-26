---
id: cli-rules
title: assist rules
group: CLI
order: 18
covers:
  - cli:rules list
  - cli:rules add
  - cli:rules index
  - cli:rules propose edit
  - cli:rules propose delete
  - cli:rules shared list
  - cli:rules shared add
  - cli:rules shared edit
  - cli:rules shared delete
  - config:sharedRules
---

See [Rules](../rules/) for how rules are written and used.

## Commands

- `assist rules list [path]` lists the rules that apply to `path`, from every `CLAUDE.md` between it and the repo root. It defaults to the current directory. `--full` shows each rule's text as well as its title.
- `assist rules add <text>` :badge[internal] adds a rule to the nearest `CLAUDE.md`'s `## Rules` section with the next free code, creating the section if needed. `--title` sets its title and `--scope <path>` picks the `CLAUDE.md`. `--user` appends it to `advice.rules` in user (db) instead, reaching every repo on every node, `--node` to this node's `~/.assist.yml`, and `--repo [name]` to the current or named repo's repo (db), shared by every node; each needs `--title`. Called by [`/add-rule`](../rules/#adding-a-rule) and [`/fix-rules`](../rules/#converting-existing-rules).
- `assist rules index` :badge[internal] lists the directories with their own `## Rules` in the root `CLAUDE.md`, so agents find them. Called by `/fix-rules`.
- `assist rules propose edit <rule>` proposes new `--text` or a new `--title` for the rule with that exact title or code, and `assist rules propose delete <rule>` proposes deleting it. The proposal waits under **Awaiting approval** on the [Rules page](../rules/#the-rules-page). `--scope <id>` names where the rule lives (`user-db`, `user-node`, `repo-db`, or `claude-md:<dir>/` for a `CLAUDE.md`).

## Shared rules

A shared rule applies only in the repos it lists, matched by their git origin, as its own section of their instructions. They are kept in the `sharedRules` key of user (db).

- `assist rules shared list` lists every shared rule with its repos; `--full` adds each one's text.
- `assist rules shared add <title> --text <text> --repo <repo...>` :badge[internal] adds a shared rule. Name repos by full origin, `org/repo`, the bare name of a repo assist knows, or `.` for this one. Called by `/add-rule`.
- `assist rules shared edit <title>` :badge[internal] changes a shared rule's `--title` or `--text`, or its repos with `--add-repo` and `--remove-repo`, as one change. Called by `/add-rule`.
- `assist rules shared delete <title>` :badge[internal] removes a shared rule from every repo. Called by `/add-rule`.
