---
id: ios-app
title: iOS app
group: Sessions
order: 11
covers:
  - route:/connect-mobile
screenshots:
  - file: ios-app-testflight-testers.png
    alt: The TestFlight testers dialog, listing internal and external testers with their status
    route: /
    setup:
      - testflight:
          bundleId: com.example.sandbox
          externalGroup: Friends
          internalGroup: Team
          team:
            - email: sam@example.com
            - email: alex@example.com
              pending: true
          testers:
            - email: sam@example.com
              group: internal
              state: INSTALLED
            - email: jordan@example.com
              group: external
              state: INSTALLED
            - email: riley@example.com
              group: external
              state: ACCEPTED
            - email: casey@example.com
              group: external
              state: INVITED
    waitFor: "[aria-label='Open menu']"
    actions:
      - click: "[aria-label='Open menu']"
      - click: text=TestFlight testers
  - file: ios-app-sessions.png
    alt: The iOS app session list, with sessions that need you above running ones
    route: /
    phone: true
    scene: dashboard
    waitFor: text=Dark mode toggle
  - file: ios-app-repo-filter.png
    alt: The iOS app session list filtered to one repo by its chip
    route: /
    phone: true
    scene: dashboard
    waitFor: text=Dark mode toggle
    actions:
      - click: "[aria-checked] >> text=sandbox"
  - file: ios-app-new-session-slash.png
    alt: Skills matching a slash word listed under the iOS app's New session prompt
    route: /
    phone: true
    scene: dashboard
    setup:
      - assist: [run, add, release, echo, release]
      - assist: [run, add, review-api, echo, review]
    waitFor: text=Dark mode toggle
    actions:
      - click: '[aria-label="New session"]'
      - click: "role=radio[name='Prompt']"
      - click: text=Repo >> visible=true
      - click: '.MuiDrawer-root >> text="sandbox"'
      - click: '[aria-label="Prompt"] >> visible=true'
      - type: /re
  - file: ios-app-connect.png
    alt: Connecting the iOS app to a home node on first launch
    route: /
    phone:
      nodes: []
    waitFor: text=Connect to a home node
    actions:
      - click: input[placeholder="https://mac.tail1234.ts.net:3100"]
      - type: https://mac.tail1234.ts.net:3100
  - file: ios-app-connect-mobile.png
    alt: The Connect mobile page, with the node's QR code and tailnet URL
    route: /connect-mobile
    setup:
      - connectMobile:
          url: https://mac.tail1234.ts.net:3100
          name: mac
    waitFor: text=https://mac.tail1234.ts.net:3100
  - file: ios-app-nodes.png
    alt: The iOS app's saved nodes, with the home node selected
    route: /
    phone:
      nodes: [laptop, desktop]
    scene: dashboard
    waitFor: text=Dark mode toggle
    actions:
      - click: '[aria-label="Nodes"]'
  - file: ios-app-backlog.png
    alt: The iOS app's Backlog tab, with the tab bar along the bottom
    route: /backlog
    phone: true
    scene: backlog
    waitFor: text=Cart total rounds to the wrong cent
  - file: ios-app-backlog-done.png
    alt: The iOS app's Backlog tab filtered to Done, with a check on each done item
    route: /backlog
    phone: true
    scene: backlog
    setup:
      - backlogItem:
          item:
            name: Search the product catalogue
            type: story
          status: done
      - backlogItem:
          item:
            name: Email a receipt after checkout
            type: story
          status: wontdo
    waitFor: text=Cart total rounds to the wrong cent
    actions:
      - click: "role=radio[name='Done']"
  - file: ios-app-nodes-rate-limit.png
    alt: A rate limit's detail in the iOS app's nodes sheet, with the current cycle and past cycles
    route: /
    phone: true
    scene: usage
    setup:
      - session:
          repo: sandbox
          prompt: Add a dark mode toggle to the settings page
          title: Dark mode toggle
          reply:
            - The toggle is in place.
          rateLimits:
            five_hour:
              usedPercentage: 72
              resetsInMinutes: 108
            seven_day:
              usedPercentage: 41
              resetsInMinutes: 3900
    waitFor: text=Dark mode toggle
    actions:
      - click: '[aria-label="Nodes"]'
      - click: "text=/5h/ >> visible=true"
  - file: ios-app-too-verbose.png
    alt: A long reply in an iOS app session with the 🙄 button to ask for a shorter answer
    route: /
    phone: true
    scene: dashboard
    setup:
      - session:
          repo: website
          prompt: Why does the **footer** overlap the cookie banner in `Layout.tsx`?
          title: Cookie banner overlap
          reply:
            - "Both are fixed to the bottom of the page, and the banner's `z-index` is lower than the footer's, so the footer is drawn over it.\n\nThe footer sets `z-index: 20` in `Footer.module.css` to stay above the page content, while the banner was given `z-index: 10` when it was added.\n\nWhenever they overlap, which is on any page shorter than the window, the footer wins."
            - "Raising the banner to `z-index: 50` keeps it above the footer without affecting the modal, which sits at 100."
    waitFor: text="Cookie banner overlap"
    actions:
      - click: text="Cookie banner overlap"
  - file: ios-app-pin.png
    alt: An unlock PIN card on an iOS app session, with Approve and Dismiss
    route: /
    phone: true
    setup:
      - session:
          repo: sandbox
          prompt: Add a theme column to the user settings table
          title: Theme setting column
          harness: claude
          status: waiting
          reply:
            - The migration adds a nullable theme column. I need a schema unlock to write it.
    waitFor: text=Theme setting column
    actions:
      - click: text=Theme setting column
      - pin:
          session: Add a theme column to the user settings table
          area: schema
          pin: "482913"
          label: a12 Theme setting
          phase: 2
  - file: ios-app-actions.png
    alt: A backlog item's session actions in the iOS app, including Mark done
    route: /
    phone: true
    scene: backlog
    setup:
      - peer: desktop
      - assistSession: [backlog, run, a1]
    waitFor: text=Dark mode toggle
    actions:
      - click: text=Dark mode toggle
      - click: '[aria-label="Session actions"]'
  - file: ios-app-preview-card.png
    alt: A proposed backlog item's card on a session's screen in the iOS app
    route: /
    phone: true
    scene: previews
    setup:
      - proposal:
          session: Add a dark mode toggle to the settings page
          item:
            name: Follow the system colour scheme
            type: story
            description: The settings page's dark mode toggle should follow the operating system's colour scheme until the user picks one.
            acceptanceCriteria:
              - With no saved choice, the page matches the operating system's scheme
              - Picking a scheme overrides the operating system's from then on
            phases:
              - name: Follow the system scheme
                tasks:
                  - Read prefers-color-scheme when no choice is saved
                  - Update the page when the system scheme changes
    waitFor: text=Dark mode toggle
    actions:
      - click: text=Dark mode toggle
  - file: ios-app-review-sheet.png
    alt: The iOS app's review sheet showing a proposed backlog item in full
    route: /
    phone: true
    scene: previews
    setup:
      - proposal:
          session: Add a dark mode toggle to the settings page
          item:
            name: Follow the system colour scheme
            type: story
            description: The settings page's dark mode toggle should follow the operating system's colour scheme until the user picks one.
            acceptanceCriteria:
              - With no saved choice, the page matches the operating system's scheme
              - Picking a scheme overrides the operating system's from then on
            phases:
              - name: Follow the system scheme
                tasks:
                  - Read prefers-color-scheme when no choice is saved
                  - Update the page when the system scheme changes
    waitFor: text=Dark mode toggle
    actions:
      - click: text=Dark mode toggle
      - click: text=Review full item
  - file: ios-app-autopilot.png
    alt: The iOS app's Autopilot tab, with the schedule card and an item running
    route: /autopilot
    phone: true
    scene: autopilot
    waitFor: text=Export orders as CSV
---

:badge[experimental] The iOS app is still being worked out, and its screens and features may change or be removed.

The assist iOS app shows your sessions on your phone: see which agents are waiting on you, read their transcripts, reply and answer their questions, away from your desk. It connects to one of your web servers over [Tailscale](https://tailscale.com/) and shows that node's sessions along with those of every [linked node](../sessions-linked-nodes/).

::screenshot{file="ios-app-sessions.png"}

## Installing

The app is distributed through TestFlight. Install [TestFlight](https://apps.apple.com/app/testflight/id899247664) on your iPhone, accept your tester invite, then install **assist** from TestFlight.

## Managing testers

Once your App Store Connect app is [configured](../cli-testflight/#config), open **TestFlight testers** from the dashboard's menu to see each tester's invite and install status. Enter an email and press **Add** to add a tester to the external group. Turn on **Internal** to invite them to your App Store Connect team instead, then add them again once they accept to put them in the internal group.

::screenshot{file="ios-app-testflight-testers.png"}

## Connecting to a home node

The node the app connects to is its home node. Before connecting, connect Tailscale on the phone and [link the node over Tailscale](../sessions-linked-nodes/#linking-over-tailscale) so its web server is reachable on your tailnet.

Open **Connect mobile** from the dashboard's menu on that node and scan its QR code with the iPhone camera. The app adds the node and makes it the home node.

::screenshot{file="ios-app-connect-mobile.png"}

To enter the address by hand instead, on first launch enter the address you open the dashboard at in a browser as the **Web server URL**, such as `https://mac.tail1234.ts.net:3100`, and press **Connect**. **Name** is filled in from the host name and labels the node chip at the top of the session list.

::screenshot{file="ios-app-connect.png"}

## Switching nodes

Tap the node chip to list your saved nodes. Tap one to make it the home node, the pencil to edit or delete it, or **Add node URL** to save another. Deleting the home node makes another saved node the home node, or, if it was the last one, takes you back to connecting a home node. The app remembers your choice across launches.

::screenshot{file="ios-app-nodes.png"}

Tap a **Rate limits** row in the sheet to see that limit's current cycle, with when it resets, and its past cycles with each one's peak and tokens. **Show more** loads older cycles.

::screenshot{file="ios-app-nodes-rate-limit.png"}

When the home node can't be reached, the app shows the error. Press **Retry now**, or pick another node under **Switch home node**.

## Getting around

The tab bar along the bottom switches between **Sessions**, **Backlog** and **History**, plus **Autopilot** once a repo has an [autopilot](../autopilot/) schedule.

Tap a repo in the chip row above the Sessions or History list to show only that repo's entries, or **All** for every repo. A dot on a repo's chip means one of its sessions needs you. The app remembers your choice across tabs and launches.

::screenshot{file="ios-app-repo-filter.png"}

On a History entry's transcript, **Resume** starts it again as a live session and opens it. Tap the conversation id under the title to copy it.

::screenshot{file="ios-app-backlog.png"}

**Todo**, **Done** and **All** above the list pick which items it shows: open ones, finished and won't-do ones, or every item.

::screenshot{file="ios-app-backlog-done.png"}

On a backlog item, pick the node and harness to run on, then tap **Start** to run it, or **Refine** to start refining it in a new session.

## Autopilot

The **Autopilot** tab shows a repo's [autopilot](../autopilot/) schedule as the dashboard's Autopilot page does, with **Run now** and **Pause** or **Resume**, the items it is running and has delivered, and its past runs. With several autopilot repos, pick one under **Repo**. The tab's icon shows a red dot while the schedule is paused after a failure.

::screenshot{file="ios-app-autopilot.png"}

Tap an item to open it, or **Open session** to open its session. **Stop** ends an item's run, and **Resume** restarts one that stopped part way. Tap a past run to see what it checked, decided and started.

## Acting on a session

Tap **⋯** on a session's screen, or long-press its row in the list, for its actions:

- **Mark done…** marks a backlog item done and ends its session.
- **Auto-advance phases** is the dashboard's [Continue](../backlog-running/#steering-a-run) toggle for a backlog run.
- **Transfer to node** moves a backlog run, or a prompt session with its conversation, to another node.
- :icon[Replay] **Start over session**, beside :icon[Replay] **Restart session**, discards the conversation and starts a new one with only the session's first prompt.
- Tap the `#` number in the header to copy the session's id, or the conversation id beneath it to copy the harness's id for the conversation.

::screenshot{file="ios-app-actions.png"}

Sessions asking you a question or proposing a backlog item are listed under **Answer here**. Backlog runs in their review phase are listed under **Review**, with a count of those waiting on you; tap it to collapse them. A session waiting on a manual check shows the check on its screen: try it, add an optional note, and tap **Works** or **Doesn't work**.

## Replying to a session

Typing a word starting with `/` in a Claude session's reply bar, or in the **New session** prompt, lists your skills and commands that match it, followed by the repo's own. Tap one to put it in your text.

::screenshot{file="ios-app-new-session-slash.png"}

Tap 🙄 under one of Claude's longer replies to ask it to say the same thing again, much more concisely.

::screenshot{file="ios-app-too-verbose.png"}

In a [Claude (SDK)](../sessions-session-area/#sdk-sessions) session, **Send** sends Claude's suggested next prompt, shown above the reply bar, while the reply is empty. Tap the suggestion to put it in your reply to edit first.

## Reviewing previews

When an agent puts something in the [preview pane](../sessions-preview-panes/), such as a proposed backlog item or a pull request, a card on its screen shows what it is, with the same buttons as on the dashboard.

::screenshot{file="ios-app-preview-card.png"}

With several previews open, pick one from the row at the top of the session's screen. **×** closes a preview without deciding.

Tap **Review full item**, or **Review** on other previews, to read the whole of it. Select text there and tap **Comment** to comment on it as in the pane: **Send to agent**, **Add to review**, **Cite a broken rule** or **Add rule**. The comments you've added to the review are listed at the bottom of the sheet, where you can remove any before you approve or reject. With linked nodes, pick the node to run on above **Approve + start**.

::screenshot{file="ios-app-review-sheet.png"}

## Approving an unlock

When an agent asks to unlock database schema or docs changes while you're watching its session in the app, the PIN shows on a card on the session's screen instead of in a desktop notification. Tap **Approve** to unlock it, or **Dismiss** to get the desktop notification instead.

::screenshot{file="ios-app-pin.png"}

## Starting a session with Siri

Start a session on the home node hands-free, such as from CarPlay, by saying "Hey Siri," then:

| Say                             | Starts                                                               |
| ------------------------------- | -------------------------------------------------------------------- |
| "Assist draft" or "Assist idea" | A [`/draft`](../backlog-writing/) session that writes a backlog item |
| "Assist bug"                    | A `/bug` session that files a bug                                    |
| "Assist prompt"                 | A plain agent session with what you say as its first prompt          |

"Backlog" works in place of "Assist". Siri asks which repo, then for your note, reads the note back and starts the session when you say yes.
