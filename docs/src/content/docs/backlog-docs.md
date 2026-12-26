---
id: backlog-docs
title: Generating documentation
group: Backlog
order: 3
covers:
  - config:docs.refreshAfter
screenshots:
  - file: backlog-refresh-docs.png
    alt: The Refresh docs popover, listing the done stories no refresh covers yet with a Create Refresh docs button
    route: /backlog
    scene: backlog
    setup:
      - assist: [config, set, docs.refreshAfter, "5", --node]
      - backlogItem:
          item:
            name: Search the product catalogue
            type: story
          status: done
      - backlogItem:
          item:
            name: Save carts between visits
            type: story
          status: done
      - backlogItem:
          item:
            name: Email a receipt after checkout
            type: story
          status: done
    waitFor: text=Cart total rounds to the wrong cent
    actions:
      - click: "button:has-text('Refresh docs')"
    crop:
      - "button:has-text('Refresh docs')"
      - ".MuiPopover-paper"
    cropPadding: 16
  - file: backlog-docs-item.png
    alt: A Refresh docs item's plan, with its one phase and no review phase
    route: /backlog/items/a8
    scene: backlog
    setup:
      - assist: [config, set, docs.refreshAfter, "5", --node]
      - backlogItem:
          item:
            name: Search the product catalogue
            type: story
          status: done
      - backlogItem:
          item:
            name: Save carts between visits
            type: story
          status: done
      - backlogItem:
          item:
            name: Email a receipt after checkout
            type: story
          status: done
      - assist: [backlog, refresh-docs]
    waitFor: "#item-section-plan"
    viewport:
      width: 1440
      height: 1400
    crop: "#item-section-plan"
    cropPadding: 24
  - file: backlog-docs-review.png
    alt: A Refresh docs approval in the preview pane, linking each changed page in the docs preview
    route: /sessions
    scene: previews
    setup:
      - preview:
          session: Add a dark mode toggle to the settings page
          kind: ask
          title: Refresh docs
          body: |
            ## Changed pages

            - [settings](http://localhost:4173/settings/) — the **Dark mode** toggle and how it follows the operating system
            - [getting-started](http://localhost:4173/getting-started/) — first-run screenshot shows the theme picker

            ## Stories included

            a1 Dark mode toggle

            ## Skipped

            - a2 Date formatting test fails west of UTC — a test fix; nothing changed for users
    waitFor: text=Refresh docs
    viewport:
      width: 1440
      height: 560
    actions:
      - click: text=Dark mode toggle
  - file: docs-preview-changes.png
    alt: A changed page in the docs preview, with its changes highlighted, a dot beside it in the sidebar and the change nav in the corner
    docsPage: sessions-daemon
    docsEdits:
      - find: "Closing the tab or restarting the web server leaves every session running with its scrollback, and any number of browser tabs can watch the same sessions."
        replace: "Closing the tab or restarting the web server leaves every session running, and any number of browser tabs can watch the same sessions."
      - find: "## Session limit"
        replace: "Restarting the daemon from the CLI does the same.\n\n## Session limit"
    waitFor: .assist-diff-nav
    viewport:
      width: 1280
      height: 720
---

A repo's user docs can be kept up to date from its backlog. Stories are built without touching the docs, and every few stories a **Refresh docs** story updates the docs pages from what they shipped, for you to review before it's committed. Docs are written once per batch of shipped behaviour, rather than reworked phase by phase while a story is still changing.

## What a repo needs

Docs refresh works in any repo whose docs pages live in `docs/src/content/docs/`, with screenshots in `docs/public/screenshots/`, such as an [Astro Starlight](https://starlight.astro.build/) site. Put the rules for writing your docs in `docs/CLAUDE.md`; the refresh follows them.

Change highlights in the docs preview and the coverage check need the same setup as assist's own docs site (see [Working on assist](../working-on-assist/)). Without it, you review the refresh's changes as a diff.

## Turning it on

Set `docs.refreshAfter` to the number of done stories that queue a refresh. Leave it unset to turn docs refresh off.

```bash
assist config set docs.refreshAfter 5
```

While it is set, a backlog run can't change the docs pages or screenshots. When a story genuinely needs to, such as one about the docs site itself, the agent asks you, and you approve [with a pin](../hooks-and-permissions/#approving-with-a-pin). That opens the docs to the current phase only.

## Queueing a refresh

Once that many stories are done, a **Refresh docs** story is queued, linking each story it covers. Bugs don't count, and while a refresh is still open, newly done stories wait for the next one.

To queue one now, click **Refresh docs** at the top of the Backlog tab. It counts the done stories no refresh covers yet; click **Create Refresh docs** in its popover to queue a story for them. While a refresh is open, the button links to it instead.

::screenshot{file="backlog-refresh-docs.png"}

## Reviewing a refresh

[Run](../backlog-running/) the Refresh docs story like any other, except that it has no review phase: once you approve its changes, it commits them and marks itself done.

::screenshot{file="backlog-docs-item.png"}

The agent reads each covered story and its commits, updates the pages for what changed for users, adds or recaptures a screenshot for each story that changed UI, and asks you to approve the changes, listing each changed page with a link to it in the docs preview at http://localhost:4173 and each UI story with its screenshot.

::screenshot{file="backlog-docs-review.png"}

In assist's docs preview, uncommitted changes are highlighted: added and changed text in green, removed text struck through in red, and changed pages marked with a dot in the sidebar.

::screenshot{file="docs-preview-changes.png"}

Step through the changes with the bar at the bottom of each changed page, which carries on to the next changed page:

- **✓ ›** marks the change done and goes to the next one not done. Once every change on a page is done, its sidebar dot becomes a hollow ring.
- **›** goes to the next change not done, leaving this one in the loop.
- **‹** steps back through every change, done or not.

Commenting on a done change puts it back in the loop. Done marks are kept in your browser, and a change the agent edits again comes back.
