---
id: autopilot
title: Autopilot
group: Backlog
order: 4
covers:
  - route:/autopilot
  - claude:autopilot
  - config:autopilot.intervalMinutes
  - config:autopilot.prompt
  - config:autopilot.node
  - config:autopilot.context
  - config:autopilot.statusCommand
screenshots:
  - file: autopilot.png
    alt: The Autopilot page with an item running, one delivered, one stalled and two past runs
    route: /autopilot
    scene: autopilot
    waitFor: text=Export orders as CSV
    viewport:
      width: 1280
      height: 1000
---

Autopilot starts a session in a repo on a schedule, with a prompt such as `/autopilot`, which judges the last run and takes the one next step.

## Setting it up

The schedule runs once `autopilot.intervalMinutes`, `autopilot.prompt` and `autopilot.node` are all set for the repo:

```bash
assist config set autopilot.intervalMinutes 60
assist config set autopilot.prompt /autopilot
assist config set autopilot.node laptop
```

`autopilot.node` names the one node whose daemon runs the schedule. `/autopilot` reads the files listed in `autopilot.context` at the start of each run, and the output of `autopilot.statusCommand` as the repo's current state:

```bash
assist config set autopilot.context CLAUDE.md,docs/strategy.md
assist config set autopilot.statusCommand "pnpm status"
```

## The Autopilot page

Once a repo has a schedule, an **Autopilot** tab appears after **Next**.

::screenshot{file="autopilot.png"}

- **Run now** starts a run straight away; **Pause** and **Resume** hold and restart the schedule.
- **Stop** ends a running item's run, and **Open session** opens it.
- **Resume** on an item that stalled part way starts its run again.

Autopilot runs approve their own items, checks and questions instead of waiting for you. When one fails, the schedule pauses with the reason in a banner; fix it and press **Resume**.
