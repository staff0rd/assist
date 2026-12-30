---
id: sessions-preview-panes
title: Preview panes
group: Sessions
order: 9
covers:
  - claude:ask
  - claude:show
  - config:sessions.askQuestion
  - config:sessions.askQuestionAutoSubmit
  - config:sessions.yolo
  - config:prs.reviewAfterRaise
screenshots:
  - file: sessions-ask.png
    alt: A proposal waiting for approval in the preview pane, with a comment added
    route: /sessions
    scene: previews
    setup:
      - preview:
          session: Add a dark mode toggle to the settings page
          kind: ask
          title: Dark mode toggle plan
          body: |
            ## Plan

            1. Add a `useColourScheme` hook that reads the saved scheme, falling back to the operating system's.
            2. Add a **Dark mode** checkbox to the settings page, next to the theme picker.
            3. Save the choice to localStorage so it survives a reload.

            ## Out of scope

            - Per-page colour overrides
            - Syncing the choice across devices
    waitFor: text=Dark mode toggle plan
    viewport:
      width: 1440
      height: 720
    actions:
      - click: text=Dark mode toggle
      - drag:
          from: text=Save the choice to localStorage
          to: text=Save the choice to localStorage
      - type: Store it per user on the server instead, so it follows them between devices
      - click: text=Add to review
  - file: sessions-design.png
    alt: A design waiting for review in the preview pane, with its Open design button and summary
    route: /sessions
    scene: previews
    setup:
      - design:
          session: Add a dark mode toggle to the settings page
          url: https://claude.ai/artifact/LXseEx7cXDjD46uKhA7G2u
          title: Dark mode settings
          body: |
            The settings page with a **Dark mode** checkbox beside the theme picker, shown in both light and dark.

            - The checkbox sits in the existing Appearance group rather than a new section.
            - Turning it on switches the page straight away, with no Save button.
    waitFor: text=Dark mode settings
    viewport:
      width: 1440
      height: 720
    actions:
      - click: text=Dark mode toggle
  - file: sessions-question.png
    alt: A question from the agent in the preview pane, with its options, an Other box and the Answer button
    route: /sessions
    scene: previews
    setup:
      - question:
          session: Add a dark mode toggle to the settings page
          title: Claude is asking a question
          questions:
            - question: Where should the Dark mode toggle go on the settings page?
              header: Placement
              multiSelect: false
              options:
                - label: Next to the theme picker
                  description: Groups it with the other appearance settings
                - label: In a new Appearance section
                  description: Leaves room for more display options later
    waitFor: text=Where should the Dark mode toggle go
    viewport:
      width: 1440
      height: 720
    actions:
      - click: text=Dark mode toggle
  - file: sessions-check.png
    alt: A manual check in the preview pane, with its steps and the Works and Doesn't work buttons
    route: /sessions
    scene: previews
    setup:
      - check:
          session: Add a dark mode toggle to the settings page
          title: Toggle switches the theme
          before: [Restart the web server]
          steps:
            - Open Settings
            - Turn on Dark mode
            - Reload the page
          changed: Adds a Dark mode toggle that saves the choice and applies it on load.
    waitFor: text=Toggle switches the theme
    viewport:
      width: 1440
      height: 720
    actions:
      - click: text=Dark mode toggle
  - file: sessions-show.png
    alt: Links, paths and a command shown in the preview pane
    route: /sessions
    scene: previews
    setup:
      - preview:
          session: Add a dark mode toggle to the settings page
          kind: show
          title: Dark mode files
          body: |
            - https://github.com/staff0rd/sandbox/blob/main/src/settings/SettingsPage.tsx
            - `src/settings/useColourScheme.ts`

            ```bash
            npm test -- src/settings
            ```
    waitFor: text=Dark mode files
    viewport:
      width: 1440
      height: 520
    actions:
      - click: text=Dark mode toggle
  - file: sessions-backlog-proposal.png
    alt: A proposed backlog item in the preview pane, its Approve button reading Approve + start + yolo while Ctrl and Shift are held
    route: /sessions
    scene: previews
    setup:
      - peer: desktop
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
    waitFor: text=Follow the system colour scheme
    viewport:
      width: 1440
      height: 760
    actions:
      - click: text=Dark mode toggle
      - down: Control
      - down: Shift
  - file: sessions-pr-preview.png
    alt: A pull request previewed before it is raised
    route: /sessions
    scene: previews
    setup:
      - pr:
          session: Add a dark mode toggle to the settings page
          title: Add a dark mode toggle to settings
          what: The settings page has a Dark mode toggle. It follows the operating system's colour scheme until you pick one, then remembers your choice.
          why: Users working at night asked for a dark theme.
          resolves:
            - "#12"
    waitFor: text=Add a dark mode toggle to settings
    viewport:
      width: 1440
      height: 620
    actions:
      - click: text=Dark mode toggle
      - click: "[aria-label='Fill the window with preview']"
  - file: sessions-issue-preview.png
    alt: A new GitHub issue in the preview pane, with its repository, type and parent above an editable description whose acceptance criteria open as an outline
    route: /sessions
    scene: previews
    setup:
      - issue:
          session: Add a dark mode toggle to the settings page
          title: Follow the system colour scheme
          body: |
            The settings page's dark mode toggle should follow the operating system's colour scheme until the user picks one.

            ## Acceptance criteria

            1. With no saved choice, the page matches the operating system's scheme
               1. The page updates when the system scheme changes
               2. A reload keeps the system scheme
            2. Picking a scheme overrides the operating system's from then on
          metadata:
            - label: Repository
              value: staff0rd/sandbox
            - label: Type
              value: Feature
            - label: Parent
              value: staff0rd/sandbox#12
              url: https://github.com/staff0rd/sandbox/issues/12
    waitFor: text=Follow the system colour scheme
    viewport:
      width: 1440
      height: 760
    actions:
      - click: text=Dark mode toggle
  - file: sessions-issue-comment.png
    alt: A comment box open on an acceptance criterion selected in a new GitHub issue
    route: /sessions
    scene: previews
    setup:
      - issue:
          session: Add a dark mode toggle to the settings page
          title: Follow the system colour scheme
          body: |
            The settings page's dark mode toggle should follow the operating system's colour scheme until the user picks one.

            ## Acceptance criteria

            1. With no saved choice, the page matches the operating system's scheme
            2. Picking a scheme overrides the operating system's from then on
          metadata:
            - label: Repository
              value: staff0rd/sandbox
            - label: Type
              value: Feature
    waitFor: text=Follow the system colour scheme
    viewport:
      width: 1440
      height: 640
    actions:
      - click: text=Dark mode toggle
      - script: select-criterion
      - type: Say what happens after the user clears their choice
  - file: sessions-issue-batch.png
    alt: Six sub-tasks previewed together, with their shared repository, type and assignee listed once and each issue a numbered line under its parent story
    route: /sessions
    scene: previews
    setup:
      - issue:
          session: Add a dark mode toggle to the settings page
          title: Create 6 GitHub issues
          body: |
            **Repository:** staff0rd/sandbox · **Type:** Subtask · **Assignees:** staff0rd

            ## [#12 Dark mode toggle](https://github.com/staff0rd/sandbox/issues/12)

            1. Implement
            2. Test AC
            3. Deploy to UAT · assigned octocat

            ## [#13 Follow the system colour scheme](https://github.com/staff0rd/sandbox/issues/13)

            4. Implement
            5. Test AC · labelled qa

               Check both light and dark system themes

            6. Deploy to UAT · assigned octocat
    waitFor: text=Create 6 GitHub issues
    viewport:
      width: 1440
      height: 760
    actions:
      - click: text=Dark mode toggle
  - file: sessions-refine.png
    alt: Three stories of an epic in the refine pane, one open with its narrative and criteria marked Good or Needs work, a flagged criterion offering suggested fixes, and Push to GitHub
    route: /sessions
    scene: previews
    setup:
      - refine:
          session: Add a dark mode toggle to the settings page
          epic:
            repo: staff0rd/sandbox
            number: 10
          stories:
            - repo: staff0rd/sandbox
              number: 12
              title: Dark mode toggle
              narrative:
                asA: user working at night
                iWant: a dark mode toggle on the settings page
                soThat: the app is easier on my eyes
              criteria:
                - The settings page has a Dark mode toggle
                - The choice is remembered across visits
              openedBody: |
                As a **user working at night**, I want **a dark mode toggle on the settings page**, so that **the app is easier on my eyes**.

                ## Acceptance criteria

                1. The settings page has a Dark mode toggle
                2. The choice is remembered across visits
              matchesGitHub: true
            - repo: staff0rd/sandbox
              number: 13
              title: Follow the system colour scheme
              narrative:
                asA: user
                iWant: the app to follow my system colour scheme
                soThat: it matches the rest of my desktop
              criteria:
                - With no saved choice, the page matches the operating system's scheme
                - The page works well in both schemes
                - Picking a scheme overrides the operating system's from then on
              flags:
                - criterion: 2
                  reason: Works well can't be tested
                  fixes:
                    - label: Rewrite
                      criteria:
                        - Text and controls meet WCAG AA contrast in both schemes
                    - label: Remove
                      criteria: []
              openedBody: |
                As a **user**, I want **the app to follow my system colour scheme**, so that **it matches the rest of my desktop**.

                ## Acceptance criteria

                - [ ] Matches the OS scheme
                - [ ] Works in both schemes
            - repo: staff0rd/sandbox
              number: 14
              title: Schedule dark mode by time of day
              criteria:
                - Dark mode turns on at a time the user picks
              openedBody: |
                ## Acceptance criteria

                1. Dark mode turns on at a time the user picks
    waitFor: text=Follow the system colour scheme
    viewport:
      width: 1440
      height: 800
    actions:
      - click: text=Dark mode toggle
      - click: "[aria-label='Fill the window with preview']"
      - click: "[aria-label='Verdict for criterion 1'] >> text=Good"
  - file: sessions-preview-tabs.png
    alt: Two previews open in one session, a question and a plan, each on its own tab with an ×
    route: /sessions
    scene: previews
    setup:
      - preview:
          session: Add a dark mode toggle to the settings page
          kind: ask
          title: Dark mode toggle plan
          body: |
            ## Plan

            1. Add a `useColourScheme` hook that reads the saved scheme, falling back to the operating system's.
            2. Add a **Dark mode** checkbox to the settings page.
      - question:
          session: Add a dark mode toggle to the settings page
          title: Toggle placement
          questions:
            - question: Where should the Dark mode toggle go on the settings page?
              header: Placement
              multiSelect: false
              options:
                - label: Next to the theme picker
                  description: Groups it with the other appearance settings
                - label: In a new Appearance section
                  description: Leaves room for more display options later
    waitFor: text=Where should the Dark mode toggle go
    viewport:
      width: 1440
      height: 640
    actions:
      - click: text=Dark mode toggle
  - file: sessions-issue-changes.png
    alt: An edit to a GitHub issue with its changed words, a removed criterion with Restore and an added one marked, under a change count, arrows and the Changes and Result switch
    route: /sessions
    scene: previews
    setup:
      - issue:
          session: Add a dark mode toggle to the settings page
          title: "Edit #12: Follow the system colour scheme"
          previousBody: |
            The settings page's dark mode toggle should follow the operating system's colour scheme until the user picks one.

            ## Acceptance criteria

            1. With no saved choice, the page matches the operating system's scheme
            2. The toggle shows a tooltip
            3. Picking a scheme overrides the operating system's
          body: |
            The settings page's dark mode toggle should follow the browser's colour scheme until the user picks one.

            ## Acceptance criteria

            1. With no saved choice, the page matches the browser's scheme
            2. Picking a scheme overrides the operating system's
            3. Clearing the choice follows the browser again
    waitFor: text=Restore
    viewport:
      width: 1440
      height: 760
    actions:
      - click: text=Dark mode toggle
  - file: sessions-new-session-preview.png
    alt: A draft handed to another repo, previewed as a new session starting in the api repo, with Auto start and Yolo switches and Start session
    route: /sessions
    scene: previews
    setup:
      - newSession:
          session: Add a dark mode toggle to the settings page
          type: draft
          repo: api
          prompt: |
            Save each user's colour scheme on the server.

            The website's settings page is gaining a dark mode toggle. Users who switch between devices want their choice to follow them, so the API needs somewhere to keep it.
    waitFor: text=Start session
    viewport:
      width: 1440
      height: 640
    actions:
      - click: text=Dark mode toggle
---

When an agent has something for you to approve or read, it opens a preview pane on its session: a proposal or decision to approve, a pull request, a backlog item or comment to create, or links and snippets to copy.

## Working in a pane

- The width toggle in the pane's header widens it over the session or shrinks it back. With the session's card focused, :kbd[Alt+A] does the same.
- :kbd[Alt+D] moves focus to the pane's main button, such as **Approve**, and pressing it again returns to the session with the pane left open.
- **Approve** accepts what is shown and the agent carries on. **Reject** turns it down, and the agent revises it and shows you the next version.
- **×** closes the preview without deciding. Nothing is approved, posted or created, and the agent hears that you closed it along with your next message.

A session can have several previews open at once, each on its own tab. Decide them in any order.

::screenshot{file="sessions-preview-tabs.png"}

## Commenting

Drag across text in the pane to select it, type a note, then:

- **Send to agent** types the note, quoting the selected text, straight into the session.
- **Add to review** adds the note to the list above the pane's buttons. **Request changes** sends every note in the list back to the agent together, each with the text it quotes, for the agent to revise and show you again.

::screenshot{file="sessions-ask.png"}

As in the [diff](../sessions-diff/#commenting), **Cite a broken rule** and **Add rule** turn a comment into a [rule](../rules/) fix or a new rule.

## Seeing what changed

When the agent edits something that is already saved, such as a shared [rule](../rules/), a GitHub issue or comment, or a pull request's description, the pane marks what changed.

::screenshot{file="sessions-issue-changes.png"}

- The arrows step through the changes.
- **Result** shows the text exactly as it will be saved, and **Changes** brings the marks back.
- Click a reworded acceptance criterion to edit it. **Restore** puts a removed one back.

## Getting your approval

Ask the agent to `/ask` about something and it puts a proposal, summary or decision in the pane and waits. Approve it and the agent goes ahead, acting on any comments you added; reject it and the agent revises it and asks again.

## Reviewing a design

When the agent designs a story or fix, the design opens in the pane with a summary. **Open design** opens it on claude.ai. Approve it, or reject it with comments and the agent revises it and asks again.

::screenshot{file="sessions-design.png"}

## Answering questions

Questions the agent asks you open in the pane as a form. Pick one option, or several where the question allows it, or choose **Other** and type your own answer, then press **Answer**. In an **Other** box, :kbd[Enter] sends the answers once every question is answered and :kbd[Shift+Enter] adds a new line.

::screenshot{file="sessions-question.png"}

Turn on **Auto submit** in the pane (`sessions.askQuestionAutoSubmit`) and a form whose questions each take one option is sent as soon as you pick the option that completes it, without pressing **Answer**.

With yolo mode on, a form whose questions each take one option and offer a (Recommended) one is answered with those options without being shown, and a manual check raised in a backlog run's review phase is marked **Works**. A backlog run in yolo mode finishes its review phase and closes itself once every acceptance criterion passes. Turn it on for a repo:

```bash
assist config set sessions.yolo true
```

Or turn it on for one session as you [start it](../sessions-creating/#the-new-session-dialog) or [approve a backlog item](#proposing-a-backlog-item). In a draft, bug or refine session, the **Yolo** switch in its [top bar](../sessions-session-area/#the-top-bar) turns it on or off for the rest of the session, whatever `sessions.yolo` says, and answers a question or check already waiting.

## Trying a change

Manual checks open in the pane. Follow the steps, then press **Works** or **Doesn't work**, with an optional note.

If a step is unclear, select the text you're unsure about, type your question and send it. The agent answers in the session, and the check stays open for you to answer.

::screenshot{file="sessions-check.png"}

## Showing links and snippets

Long links, paths and commands wrap in the terminal and break when you click or copy them. Ask the agent to `/show` them and they open whole in the pane.

::screenshot{file="sessions-show.png"}

## Proposing a backlog item

When [`/draft`](../backlog/) or [`/bug`](../backlog/) has written an item, the whole item, with its description, acceptance criteria and plan, opens in the pane.

::screenshot{file="sessions-backlog-proposal.png"}

- **Approve** adds the item to the backlog.
- Hold :kbd[Shift] and it becomes **Approve + start**, which adds the item and starts running it in a new session.
- Hold :kbd[Ctrl+Shift] and it becomes **Approve + start + yolo**, which also runs the item in [yolo mode](#answering-questions).

With [linked nodes](../sessions-linked-nodes/), pick the node to run it on beside **Approve**. It starts on the node selected in the toolbar unless you pick another.

## Starting a session in another repo

Name another repo when you ask for a [draft or bug](../backlog-writing/#writing-for-another-repo), or ask the agent to start a session there with a prompt, and it writes the prompt and opens it in the pane. **Start session** starts a session in that repo with only that prompt.

::screenshot{file="sessions-new-session-preview.png"}

- **Auto start**, on a draft or bug, approves the item the new session proposes and starts its run.
- **Yolo** runs the new session in [yolo mode](#answering-questions), whatever the repo's `sessions.yolo` says.

Comments you approve with are edits to the prompt: the agent makes them before the session starts.

## Previewing a pull request

When the agent raises or edits a [pull request](../pull-requests/), the title and description open in the pane for you to approve before it goes to GitHub.

::screenshot{file="sessions-pr-preview.png"}

- Drop or paste images onto the pane to attach screenshots to the description, and give each a caption and an optional group.
- **Draft** raises a new pull request as a draft.
- **Auto-merge (squash)** squash-merges it once its required checks pass.
- **Review PR** [reviews](../sessions-pr-review/) it once it's raised, then addresses the findings. It starts ticked unless `prs.reviewAfterRaise` is `false`.
- **Post to Slack** announces it in Slack at the end.

Issue and pull request comments and [Slack posts](../slack/) the agent writes open in the pane the same way, for approval before they are sent.

## Filing a GitHub issue

When the agent files a [GitHub issue](../github-issues/), its title, repository, type and other details open in the pane with its description. Edit the description before approving, and the issue is created as you left it. Its acceptance criteria open as an [outline](../browser-extension/#acceptance-criteria) of rows.

::screenshot{file="sessions-issue-preview.png"}

Select text in a criterion to comment on it; **Send to agent** sends your note, quoting the text and naming the criterion.

::screenshot{file="sessions-issue-comment.png"}

When the agent files several issues at once, such as the sub-tasks of a few stories, they share one preview. What they have in common is listed once at the top, and each issue is a numbered line under its parent, with only what sets it apart. Approving creates them all, in the order shown.

::screenshot{file="sessions-issue-batch.png"}

## Refining stories

An agent refining an epic's stories opens them all in one pane, in the epic's order, starting at the first story that differs from GitHub. Each thing you do reaches the agent as you do it, and nothing is written to GitHub until you press a button that says so.

::screenshot{file="sessions-refine.png"}

- Mark each criterion **Good** or **Needs work**. **Needs work** asks what is wrong and sends your note to the agent, whose reply and revised wording appear under the criterion. A revised criterion needs a verdict again.
- A criterion the agent flags shows why, with fixes that rewrite, split or remove it. **Use** applies one, and **Undo** takes it back.
- **Edit** lets you change the title, the As a / I want / so that and the criteria in place. Select text in a story to comment on it.
- Add a criterion, or move one to another story or to a new one. **Add story** adds a story, and **Create on GitHub** creates it under the epic.
- **Remove story** marks a story to close, and **Keep** changes your mind. **Close** on the story closes it on GitHub as not planned and takes it off the epic.
- The arrows beside each story reorder them, and **Save order** saves the new order to the epic.
- **Push to GitHub** shows the change to the issue as a diff, which you can comment on, and writes it once you approve. It changes only the title, the As a / I want / so that and the acceptance criteria, written as a numbered list, and leaves the rest of the description as it is on GitHub.
- **Done** ends the pane, telling the agent which stories changed or still need work.
