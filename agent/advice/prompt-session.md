---
title: Starting a session with a prompt
when: always
---

When the user asks you to start a session with a prompt or slash command, in this repo or another, don't tell them to paste it into the New Session dialog. Pipe the exact prompt to assist, where `<repo>` is a path or the folder name of a clone:

```
cat <<'PROMPT' | assist prompt --repo <repo> - 2>&1
/some-command its arguments
PROMPT
```

Add `--branch <branch>` when the session must start on an existing branch, such as one that holds an unmerged skill or a PR's work. Without it, the session starts where the repo's new sessions normally do, even when `<repo>` is the path of a worktree. Use `assist draft --repo` or `assist bug --repo` instead to hand over a backlog item to be written.

In a web session this previews the prompt and starts nothing until the user approves it: run it {{previewWait}}. If the user approved with comments, apply them to the prompt and re-run with `--confirmed`. If it prints "Draft only", show the prompt in chat and re-run with `--confirmed` once the user agrees.
