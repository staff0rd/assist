---
id: sessions-overview
title: Sessions dashboard
group: Sessions
order: 0
covers:
  - config:sessions.textSizeOffset
  - route:/sessions
  - cli:sessions
  - cli:sessions web
screenshots:
  - file: sessions-dashboard.png
    alt: The sessions dashboard with agents, /draft and /bug sessions in three repos and a dev server
    route: /sessions
    scene: dashboard
    waitFor: text=Pricing page copy
    actions:
      - click: text=Dark mode toggle
  - file: sessions-toolbar.png
    alt: The dashboard toolbar
    route: /sessions
    scene: dashboard
    waitFor: text=Pricing page copy
    crop: "[data-testid='toolbar']"
  - file: sessions-menu.png
    alt: The dashboard menu
    route: /sessions
    scene: dashboard
    waitFor: text=Pricing page copy
    actions:
      - click: "[aria-label='Open menu']"
    crop: ".MuiMenu-paper"
---

## The dashboard

The **Sessions** page is where you run and watch coding agents. The sidebar lists every live session as a card, grouped by repo, and the session area shows the selected session's transcript or terminal.

A session is either an agent (Claude, Codex or pi) working on a prompt or an assist command such as `/draft`, or a **run** session that executes one of the repo's `run` entries, such as a dev server.

::screenshot{file="sessions-dashboard.png"}

Here the sandbox repo has three sessions, so they share a group: an agent waiting on an answer, a dev server and an agent still working. The `api` repo has a `/draft` session asking a question about a new backlog item, and the `website` repo has a `/bug` session filing a bug.

## Starting it

```bash
assist
```

This starts the web server on port 3100 and opens it in your browser. `assist sessions web --port <n>` picks another port, and `--no-open` skips the browser.

## The toolbar

::screenshot{file="sessions-toolbar.png"}

From left to right:

- **Refresh** restarts the web server. Sessions keep running.
- **Tabs**:
  - **Sessions** (:kbd[Alt+1]) — this page.
  - [Backlog](../backlog/) (:kbd[Alt+2]) — the selected repo's backlog items.
  - [Next](../next/) (:kbd[Alt+3]) — what to pick up next.
  - [Inbox](../inbox/) (:kbd[Alt+4]) — messages from people that need a reply, with a count of how many.
- **Repo picker** (:kbd[Alt+R]) chooses the repo the toolbar acts on. It lists the repo the web server started in and every repo a session has run in, then every other repo under `clone.baseDir` (default `~/git`); type to filter. Selecting a card switches it to that card's repo.
- **VS Code** opens the selected repo in VS Code, and **GitHub** opens it on GitHub.
- **+** (:kbd[Mod+N] or :kbd[Alt+N]) opens the new-session dialog (see [Creating sessions](../sessions-creating/)).
- A **PRs** menu appears when the repo has open [pull requests](../pull-requests/#the-prs-menu), and a run menu when the repo has [`run` entries](../run-commands/).
- :icon[HelpOutlineOutlined] **Help** opens these docs in a new window.
- :icon[AccountBalanceOutlined] **Rules** opens the [rules](../rules/#the-rules-page) for the selected session's repo.
- The :icon[Settings] **cog** (:kbd[Alt+W]) opens the [Config](../config/) page.
- The :icon[Menu] **menu** (:kbd[Alt+E]) holds the rest.

Every shortcut can be changed, see [Keyboard shortcuts](../sessions-keyboard/).

The menu has **Toggle dark mode**, [Card mode](../sessions-sidebar/#card-mode), **Text size**, **Show render HUD**, **Keyboard shortcuts**, [Connect mobile](../ios-app/#connecting-to-a-home-node) (for the :badge[experimental] iOS app), **Restart daemon** and **Update assist**. Restart and update both ask before acting.

::screenshot{file="sessions-menu.png"}

**Text size** (`sessions.textSizeOffset`) makes the dashboard's text larger or smaller, a pixel per step from −4 to +8. Terminals keep their size.

## The status bar

The bar along the bottom of every page holds:

- The **usage figures** on the left, your current 5-hour and 7-day usage per harness. Hover them for the breakdown, or click to open the [Usage](../usage/) page.
- A **failed requests** count, when requests from the page have failed. Click it to list them, with each one's time, path, node and outcome, and **Clear** to empty the list. When you have a clone of assist, the bug button on a request starts a `/bug` session in it to report the failure.
- The **version badge** (:kbd[Alt+Q]) on the right, which shows how many updates are ready and opens the [Nodes](../updating/#the-nodes-page) page.

## Releases and News

The [Releases](../releases/) and [News](../news/) tabs appear only once they're set up, so they aren't in the screenshot. They sit between Next and Inbox, so with both shown they take :kbd[Alt+4] and :kbd[Alt+5] and Inbox moves to :kbd[Alt+6].
