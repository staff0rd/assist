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
  - file: autopilot-delivered.png
    alt: The Delivered list with a stalled item first, then the latest 10 finished ones and Show all
    route: /autopilot
    scene: autopilot
    setup:
      - apiStub:
          path: /api/autopilot/status
          json:
            status:
              cwd: ~/repos/sandbox
              prompt: /autopilot
              intervalMinutes: 60
              node: laptop
              localNode: laptop
              scheduledHere: true
              paused: false
              failure: null
              running: null
              nextTickAt: "{{in:20m}}"
              followUp: null
              lastTick: null
              runs: []
              items: []
            items:
              - id: 13
                name: Fix flaky date test
                status: in-progress
                sessionId: null
                startedAt: "{{ago:3h}}"
                why: null
                phase: 2
                totalPhases: 2
                donePhases: 1
                remaining:
                  [
                    { number: 2, name: Pin the clock in date tests },
                    { number: null, name: Review },
                  ]
                commits: 3
                insertions: 120
                deletions: 14
              - id: 12
                name: Dark mode toggle
                status: done
                sessionId: null
                startedAt: "{{ago:3h}}"
                finishedAt: "{{ago:2h}}"
                why: null
                delivered: Dark mode toggle is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 11
                name: Paginate the orders API
                status: done
                sessionId: null
                startedAt: "{{ago:8h}}"
                finishedAt: "{{ago:7h}}"
                why: null
                delivered: Paginate the orders API is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 10
                name: Show order totals in the header
                status: done
                sessionId: null
                startedAt: "{{ago:13h}}"
                finishedAt: "{{ago:12h}}"
                why: null
                delivered: Show order totals in the header is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 9
                name: Cache product images
                status: done
                sessionId: null
                startedAt: "{{ago:18h}}"
                finishedAt: "{{ago:17h}}"
                why: null
                delivered: Cache product images is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 8
                name: Add a CSV import for customers
                status: done
                sessionId: null
                startedAt: "{{ago:23h}}"
                finishedAt: "{{ago:22h}}"
                why: null
                delivered: Add a CSV import for customers is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 7
                name: Retry failed webhooks
                status: done
                sessionId: null
                startedAt: "{{ago:28h}}"
                finishedAt: "{{ago:27h}}"
                why: null
                delivered: Retry failed webhooks is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 6
                name: Highlight overdue invoices
                status: done
                sessionId: null
                startedAt: "{{ago:33h}}"
                finishedAt: "{{ago:32h}}"
                why: null
                delivered: Highlight overdue invoices is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 5
                name: Rename Customers to Clients
                status: done
                sessionId: null
                startedAt: "{{ago:38h}}"
                finishedAt: "{{ago:37h}}"
                why: null
                delivered: Rename Customers to Clients is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 4
                name: Add keyboard shortcuts to search
                status: done
                sessionId: null
                startedAt: "{{ago:43h}}"
                finishedAt: "{{ago:42h}}"
                why: null
                delivered: Add keyboard shortcuts to search is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 3
                name: Trim the login page bundle
                status: done
                sessionId: null
                startedAt: "{{ago:48h}}"
                finishedAt: "{{ago:47h}}"
                why: null
                delivered: Trim the login page bundle is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 2
                name: Send a weekly sales email
                status: done
                sessionId: null
                startedAt: "{{ago:53h}}"
                finishedAt: "{{ago:52h}}"
                why: null
                delivered: Send a weekly sales email is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
              - id: 1
                name: Archive old orders
                status: done
                sessionId: null
                startedAt: "{{ago:58h}}"
                finishedAt: "{{ago:57h}}"
                why: null
                delivered: Archive old orders is live
                phase: 2
                totalPhases: 2
                donePhases: 2
                remaining: []
                commits: 3
                insertions: 120
                deletions: 14
    waitFor: text=/Show all \d+ delivered/
    crop: "section:has(h2:has-text('Delivered'))"
    viewport:
      width: 1280
      height: 1400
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
- **Delivered** lists stalled items first, then the latest 10 finished ones, or 5 on the phone. **Show all** lists every one.

::screenshot{file="autopilot-delivered.png"}

Autopilot runs approve their own items, checks and questions instead of waiting for you. When one fails, the schedule pauses with the reason in a banner; fix it and press **Resume**.
