---
id: sessions-sidebar
title: Sidebar and cards
group: Sessions
order: 1
covers:
  - config:sessions.cardMode
screenshots:
  - file: sessions-sidebar.png
    alt: Sidebar cards in the waiting, running and done states
    route: /sessions
    scene: dashboard
    waitFor: text=Pricing page copy
    viewport:
      width: 1280
      height: 480
    crop: "[data-testid=sidebar]"
  - file: sessions-clone-badge.png
    alt: A session card's detail line with the house icon of a session running in the repo's own clone
    route: /sessions
    scene: dashboard
    waitFor: text=Pricing page copy
    actions:
      - hover: "[data-testid=sidebar] svg:has(path[d^='m12 5.69'])"
    crop: "[data-testid=sidebar]"
    viewport:
      width: 1280
      height: 480
  - file: sessions-wrap-up.png
    alt: The wrap-up dialog for a sidebar group, with an optional Expectations note
    route: /sessions
    scene: dashboard
    waitFor: text=Pricing page copy
    actions:
      - hover: "[aria-label^='Wrap up all sessions in']"
      - click: "[aria-label^='Wrap up all sessions in']"
      - click: "[role='dialog'] textarea >> nth=0"
      - type: Commit everything to main, no PRs
    viewport:
      width: 1280
      height: 640
  - file: sessions-history.png
    alt: The History tab listing past sessions in the selected repo
    route: /sessions
    scene: history
    waitFor: "role=tab[name=/^History\\s*4$/]"
    actions:
      - click: "role=tab[name=/^History/]"
    viewport:
      width: 1280
      height: 560
    crop: "[data-testid=sidebar]"
  - file: sessions-card-mode.png
    alt: Card mode's board, with a dev server in the Servers strip above session cards in Needs you and Working
    route: /sessions
    scene: dashboard
    setup:
      - assist: [config, set, sessions.cardMode, "true", --node]
    waitFor: text=Needs you
    viewport:
      width: 1280
      height: 640
  - file: sessions-card-pane.png
    alt: An opened card in card mode, with the session's controls in the pane header and the backlog item chip on its card
    route: /sessions
    scene: backlog
    setup:
      - assist: [config, set, sessions.cardMode, "true", --node]
      - assistSession: [backlog, run, a1]
    waitFor: text=Dark mode toggle
    actions:
      - click: text=Dark mode toggle
    viewport:
      width: 1440
      height: 720
  - file: sessions-close-mark-done.png
    alt: A backlog item's card with its × turned into a ✓ while Shift and Ctrl are held over it
    route: /sessions
    scene: backlog
    setup:
      - assistSession: [backlog, run, a1]
    waitFor: text=Dark mode toggle
    actions:
      - hover: "[title^='Dismiss session']"
      - down: Shift
      - down: Control
    viewport:
      width: 1280
      height: 480
  - file: sessions-browser-chip.png
    alt: A session card with a Browser chip, waiting for a site to be allowed in Firefox
    route: /sessions
    setup:
      - session:
          repo: website
          prompt: Check the checkout page on staging
          title: Check staging checkout
          hold: true
          reply:
            - "I'll open the staging checkout and walk through it."
      - browserPrompt:
          session: Check the checkout page on staging
          wants: act on staging.example.com
    waitFor: "[data-testid=sidebar] >> text=Browser"
    crop: "[data-testid=sidebar]"
    viewport:
      width: 1280
      height: 360
  - file: sessions-context-usage.png
    alt: A session's context usage, with Messages opened to show its largest types and tools
    route: /sessions
    setup:
      - session:
          repo: website
          prompt: Why does the footer overlap the cookie banner?
          title: Footer over cookie banner
          reply:
            - "Both are fixed to the bottom of the page, and the banner's `z-index` is lower than the footer's, so the footer is drawn over it."
            - "Raising the banner to `z-index: 50` keeps it above the footer without affecting the modal, which sits at 100."
          contextUsage:
            categories:
              - {
                  id: messages,
                  name: Messages,
                  tokens: 48200,
                  color: blue,
                  kind: used,
                }
              - {
                  id: system_tools,
                  name: System tools,
                  tokens: 14100,
                  color: blue,
                  kind: used,
                }
              - {
                  id: memory_files,
                  name: Memory files,
                  tokens: 4300,
                  color: blue,
                  kind: used,
                }
              - {
                  id: system_prompt,
                  name: System prompt,
                  tokens: 3600,
                  color: blue,
                  kind: used,
                }
              - {
                  id: skills,
                  name: Skills,
                  tokens: 1800,
                  color: blue,
                  kind: used,
                }
              - {
                  id: mcp_tools_deferred,
                  name: MCP tools (deferred),
                  tokens: 21000,
                  color: grey,
                  kind: deferred,
                }
            totalTokens: 72000
            maxTokens: 200000
            rawMaxTokens: 200000
            percentage: 36
            gridRows: []
            model: claude-sonnet-4-5
            memoryFiles:
              - {
                  path: /home/sandbox/repos/website/CLAUDE.md,
                  type: Project,
                  tokens: 4300,
                }
            mcpTools: []
            agents: []
            isAutoCompactEnabled: true
            autoCompactThreshold: 167000
            messageBreakdown:
              toolCallTokens: 6100
              toolResultTokens: 31500
              attachmentTokens: 0
              assistantMessageTokens: 8200
              userMessageTokens: 2400
              redirectedContextTokens: 0
              unattributedTokens: 0
              toolCallsByType:
                - { name: Read, callTokens: 2100, resultTokens: 22400 }
                - { name: Bash, callTokens: 2900, resultTokens: 7600 }
                - { name: Edit, callTokens: 1100, resultTokens: 1500 }
              attachmentsByType: []
    waitFor: "[aria-label^='Context 36%']"
    actions:
      - click: "[aria-label^='Context 36%']"
      - click: "[aria-label='Context usage'] >> text=Messages"
    viewport:
      width: 1280
      height: 720
---

## Session cards

Each card shows a status glyph, the session's title and a line of details.

::screenshot{file="sessions-sidebar.png"}

| Glyph              | Status                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| :status[running]   | Running: the agent is working, or the run is live                                                                                                                               |
| :status[verifying] | Running [`assist verify`](../verify/)                                                                                                                                           |
| :status[waiting]   | Waiting on you: a reply, a permission prompt or a preview to approve                                                                                                            |
| :status[question]  | Waiting on you to [answer a question](../sessions-preview-panes/#answering-questions) or [approve a proposed backlog item](../sessions-preview-panes/#proposing-a-backlog-item) |
| :status[check]     | Waiting on you to [try a change by hand](../sessions-preview-panes/#trying-a-change)                                                                                            |
| :status[design]    | Waiting on you to [review a design](../sessions-preview-panes/#reviewing-a-design)                                                                                              |
| :status[done]      | Done                                                                                                                                                                            |
| :status[error]     | Exited with an error                                                                                                                                                            |
| :status[stopped]   | Stopped, holding unpushed work (see [Parallel work](../sessions-parallel-work/))                                                                                                |

The detail line shows the repo, then the session type or, for a backlog run, the phase it is on, followed by any pull request, backlog item and issue it is linked to, and any badges:

| Badge           | Shown when                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------- |
| :badge[clone]   | The session runs in the repo's own clone rather than a worktree; hover it for the clone's path |
| :badge[serving] | The session is a dev server, linking to its port                                               |
| :badge[node]    | The session runs on a linked node                                                              |

::screenshot{file="sessions-clone-badge.png"}

## Allowing a browser request

A **Browser** chip on a card means its agent needs you to [allow something in Firefox](../browser-extension/#letting-agents-use-a-site). Click it to bring that Firefox window to the front.

::screenshot{file="sessions-browser-chip.png"}

## What fills the context window

The percentage on a card is how much of the model's context window the session has used. On a Claude (SDK) session, click it to see what is filling the window, largest first. Open a category, such as **Messages** or **MCP tools**, to see its largest items, and press **Refresh** to read it again.

::screenshot{file="sessions-context-usage.png"}

From the keyboard, press :kbd[ArrowRight] on a focused card to reach its **Browser** chip and context percentage.

## Grouping and order

Cards are grouped by repo. A repo with one session shows a lone card; two or more get a group header with a count, which collapses the group, and an × on hover that closes every session in it. Sessions a backlog run launches nest under that run's card.

Starred sessions, and the groups holding them, come first; everything else keeps the order it started in. :kbd[Mod+.] jumps straight to the next session waiting on you, including those with a question or check.

A group you collapse stays where it is, marked with a pin, until you open it or its last session closes.

The button at the left of the tab row hides the sidebar; the same button then appears in the toolbar to bring it back.

## Closing a session

The × on a card ends the session. A finished session is dismissed straight away; anything still live asks first, because closing kills its process. A card with nested sessions offers to close just itself or all of them. Hold :kbd[Shift] as you click the × or press :kbd[Enter] to skip the confirmation; on a card with nested sessions this closes all of them. On a backlog item's card, hold :kbd[Shift+Ctrl] as you click the × to also mark the item done, as **Done** does; the × turns into a ✓ while you hold them.

::screenshot{file="sessions-close-mark-done.png"}

An agent can also close its own session: [`/close`](../sessions-cli/#slash-commands) has it check its work is finished first.

When the session holds unpushed work, closing stops it instead of removing it. The card stays, greyed, with **Restart** and a discard button that either throws the changes away or just drops the card, leaving the files on disk.

## Wrapping up a group

When you're done with a stretch of work, :icon[TaskAlt] on a group's header, shown on hover beside its ×, asks every agent session in the group whether anything is left. Add an optional **Expectations** note, such as "commit everything to main, no PRs", and each session follows it while it finishes up; hold :kbd[Shift] as you click to skip the note. Idle sessions are asked at once, and running ones when they next go idle, marked **wrap-up queued** until then.

::screenshot{file="sessions-wrap-up.png"}

A session with nothing left closes itself. One with work left stays open, its card listing each leftover under an amber chip until you next prompt it. While the wrap-up runs, the group's header counts how many closed, how many have leftovers and how many are still wrapping up.

## History

The **History** tab lists past sessions in the selected repo. The search box searches their transcripts and shows a snippet of each match.

::screenshot{file="sessions-history.png"}
Clicking an entry shows its transcript, and **Resume** starts it again as a live session.

## Card mode

:badge[experimental] **Card mode** in the dashboard menu (`sessions.cardMode`) swaps the sidebar and session area for a board of session cards: **Needs you** holds the sessions waiting on you, **Working** those still running, and the collapsed **Other** group those that are done, stopped or failed. The chips above the board narrow it to one repo. Dev servers sit in the **Servers** strip instead of on cards, each with its port link and **Stop**, or **Restart** once it has exited; click one to read its log.

::screenshot{file="sessions-card-mode.png"}

A card for a session working on a backlog item shows the item's chip, which opens the item.

Opening a card shows the session above its pending question, plan, check or design, with the session's [top bar](../sessions-session-area/#the-top-bar) controls in the pane's header. **Hide session** leaves just the preview, or, with nothing pending, the agent's last message and a box to reply to it; **Show session** brings the session back.

::screenshot{file="sessions-card-pane.png"}
