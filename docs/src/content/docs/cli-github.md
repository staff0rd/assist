---
id: cli-github
title: assist github
group: CLI
order: 14
covers:
  - cli:activity
  - cli:github commits
  - cli:github issue fix-structure
  - cli:github issue create
  - cli:github issue edit
  - cli:github issue comment
  - cli:github issue edit-comment
  - cli:github issue started
  - cli:github issue unassign
  - cli:github issue label
  - cli:github issue refine
  - cli:github issue refine-reply
---

## Activity

- `assist activity` charts your GitHub contributions per week over the last 30 days. `--since <YYYY-MM-DD>` starts it elsewhere.
- `assist github commits <org>` reports commits across an organisation's repos per repo and author over the last 30 days. `--since <YYYY-MM-DD>` changes the window, `--top <n>` keeps the busiest repos and `--json` prints JSON.

## Issue types

`assist github issue fix-structure <target>` sets the issue types down an issue's sub-issue tree, so each level below the target carries the next type in the chain. The target is `owner/repo#number`, an issue URL, or a number with `--repo`. It only reports the changes until you pass `--apply`.

- `--type-chain <names>` replaces the default chain, `Epic,Story,Subtask`.
- `--level <level>` names the target's own level when its type isn't in the chain.
- `--strip-label <label>` removes a label from every issue in the tree, and can be repeated.

## Issues

These back [`/github`](../github-issues/). Each takes `-R <owner/repo>` for an issue outside the current repo.

- `assist github issue create` :badge[internal] files an issue. Called by `/github create`.
  - `--title` and `--body` set its text. `--body` may be empty, and `--body -` reads it from stdin.
  - `--label`, `--milestone`, `--project`, `--status`, `--type` and `--parent` set those fields.
  - `--assignee` takes a login or `@me`, repeated or comma-separated.
  - `--blocked-by <issue>` adds a Blocked by link. Repeat it for more.
  - `--screenshot '[Group/]Caption=path'` attaches an image under the issue's `## Screenshots` section.
  - `--json <file|->` creates several issues under one approval, in the order they're previewed. It takes an array of `{title, body, repo, type, parent, blockedBy, project, status, labels, milestone, assignees}`.
- `assist github issue edit <number>` :badge[internal] reworks an issue's description in the preview pane. Called by `/github`. These options change more, and all but `--screenshot` combine into one preview:
  - `--title` renames it.
  - `--type <name>` changes its type.
  - `--parent <issue>` makes it a sub-issue.
  - `--blocked-by <issue>` and `--remove-blocked-by <issue>` add and remove Blocked by links. Repeat them for more.
  - `--screenshot` attaches an image.
- `assist github issue comment <number>` :badge[internal] comments on an issue with `--body`, attaching images with `--screenshot`. Called by `/github update`.
- `assist github issue edit-comment <comment-id>` :badge[internal] replaces a posted comment with `--body`. Called by agents revising an issue comment.
- `assist github issue refine --json <file|->` :badge[internal] opens a set of stories, usually an epic's, in the [refine pane](../sessions-preview-panes/#refining-stories) from `{epic, stories: [{repo, number, title, narrative, criteria, flags}]}`, where a flag gives a criterion a reason and suggested fixes. Called by agents refining an epic's stories.
- `assist github issue refine-reply <owner/repo#n> <criterion>` :badge[internal] answers a criterion in the open refine pane with `--revise <text>`, `--reply <text>` or `--flag-json <file|->`. Called by agents refining an epic's stories.
- `assist github issue started <number>` :badge[internal] assigns the issue to you and moves it to In Progress on its boards. Called by `/github started`.
- `assist github issue unassign <number>` :badge[internal] removes you, or each `--assignee` login, from the issue's assignees. Called by agents removing an assignee.
- `assist github issue label <number...>` :badge[internal] adds each `--add <label>` to and removes each `--remove <label>` from every listed issue, without a preview, printing a line per issue; `-R <owner/repo>` targets another repo. Called by agents changing an issue's labels.
