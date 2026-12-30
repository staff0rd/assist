---
id: backlog-writing
title: Writing items
group: Backlog
order: 1
covers:
  - claude:draft
  - claude:bug
  - claude:refine
  - config:backlog.requirePrediction.registry
screenshots:
  - file: backlog-new-draft.png
    alt: The new-session dialog in draft mode with a brief description typed in
    route: /sessions
    scene: dashboard
    waitFor: text=Pricing page copy
    actions:
      - click: "[aria-label='New session']"
      - click: "[role='dialog'] textarea"
      - type: Show prices in the visitor's currency
    highlight:
      - "[role='dialog'] [aria-label='Mode'] >> text=draft"
  - file: backlog-new-bug.png
    alt: The new-session dialog in bug mode with a brief description typed in
    route: /sessions
    scene: dashboard
    waitFor: text=Pricing page copy
    actions:
      - click: "[aria-label='New session']"
      - click: "[role='dialog'] [aria-label='Mode'] >> text=bug"
      - click: "[role='dialog'] textarea"
      - type: Cart total is a cent too high for three $0.10 items
    highlight:
      - "[role='dialog'] [aria-label='Mode'] >> text=bug"
---

Items are written with an agent rather than typed in: briefly describe what you want, answer its questions, and approve the item it proposes.

## Drafting a story

::screenshot{file="backlog-new-draft.png"}

Start a **draft** session from the [new-session dialog](../sessions-creating/), or run `/draft [description]` in any session. The agent reads the code around your idea, asks a few questions one at a time, then proposes the item in the [preview pane](../sessions-preview-panes/#proposing-a-backlog-item): a name, a description, acceptance criteria and a plan.

A plan is a list of phases (context windows), each a working slice of the feature with its own tasks. Every plan ends with a [review phase](../backlog-running/#the-review-phase). An item can also list manual checks, things only you can confirm, such as how something looks; you're asked to try them only in its review phase, once every phase is done.

Mention a Jira key, a GitHub issue or a Slack thread while drafting, and the item is linked to it.

### Requiring a prediction

In a repo whose [autopilot](../autopilot/) [wakes on predictions](../autopilot/#waking-on-predictions), you can require every story to name the prediction it tests, so each run has a result to wait on. Point `backlog.requirePrediction.registry` at a JSON array of `{ "id" }` predictions, relative to the repo root, and a story is only accepted when it names one of their ids, or gives a one-line reason it changes no behaviour. The prediction, or the reason, shows on the item. Bugs are exempt:

```bash
assist config set backlog.requirePrediction.registry docs/predictions.json
```

## Filing a bug

::screenshot{file="backlog-new-bug.png"}

Start a **bug** session, or run `/bug [description]` with a brief description of what's wrong. The agent works out the steps to reproduce it, what should happen and what happens instead, asking only about what it can't find in the code, and proposes a bug with those and its acceptance criteria. A bug has no plan: the agent that fixes it works out how.

## Writing for another repo

To write an item for a repo other than the session's own, name it as you ask, such as `/draft in ~/git/api an endpoint for saved searches` or "is this a bug in ~/git/api?". The agent hands your request to a [new session in that repo](../sessions-preview-panes/#starting-a-session-in-another-repo), which writes the item there.

## Refining an item

**Refine** on an item, or `/refine <id>` in a session, starts a conversation about the item. Tell the agent what to change: its name, description, type, acceptance criteria, plan or linked issue, or feedback to keep as a comment. A change to the plan opens in the preview pane as a diff of its phases for you to approve.

## Designing the UI

When a story or bug fix substantially changes the UI, the agent [designs](../design/) it while drafting, filing or refining: it publishes a design artifact and opens it in the [preview pane](../sessions-preview-panes/#reviewing-a-design) for you to approve, revising it after each rejection, then links it from the item's description and activity. Refining a UI-heavy item with no design gets it one, and a refinement that substantially changes the UI updates the existing design.
