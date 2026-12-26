---
id: cli-roam
title: assist roam
group: CLI
order: 31
covers:
  - cli:roam show-activity
  - cli:roam stop-activity
  - cli:roam show-claude-code-icon
  - cli:roam stop-claude-code-icon
  - config:roam.token
---

## Agent activity

These commands show and clear the agent icons in the Roam desktop app while an agent works. Add them to your harness's hooks yourself: the `show` command to a hook that fires on each tool call, and the `stop` command to the hook that fires when the agent stops.

- `assist roam show-activity` lights the agent icons and, with a Roam token set, gives your office a random emoji status.
- `assist roam stop-activity` clears the icons and the emoji status.
- `assist roam show-claude-code-icon` and `assist roam stop-claude-code-icon` are their older names.

To set the office emoji status, give a Roam personal access token, from **User Settings** → **Developer** in Roam:

```bash
assist config set roam.token <pat>
```
