---
id: sessions-session-area
title: The session area
group: Sessions
order: 3
covers: []
screenshots:
  - file: sessions-top-bar.png
    alt: The top bar of a waiting session
    route: /sessions
    scene: dashboard
    waitFor: text=Pricing page copy
    viewport:
      width: 1280
      height: 400
    actions:
      - click: text=Dark mode toggle
    crop: "[data-testid=session-top-bar]"
  - file: sessions-sdk.png
    alt: A Claude (SDK) session showing its transcript, with 🙄 on an earlier reply and the composer offering a suggested next prompt
    route: /sessions
    scene: dashboard
    setup:
      - session:
          repo: website
          prompt: Why does the **footer** overlap the cookie banner in `Layout.tsx`?
          title: Cookie banner overlap
          reply:
            - "Both are fixed to the bottom of the page, and the banner's `z-index` is lower than the footer's, so the footer is drawn over it.\n\nThe footer sets `z-index: 20` in `Footer.module.css` to stay above the page content, while the banner was given `z-index: 10` when it was added.\n\nWhenever they overlap, which is on any page shorter than the window, the footer wins."
            - "Raising the banner to `z-index: 50` keeps it above the footer without affecting the modal, which sits at 100."
          suggestion: Raise the banner's z-index
    waitFor: text="Cookie banner overlap"
    actions:
      - click: text="Cookie banner overlap"
      - hover: text=Whenever they overlap
    viewport:
      width: 1280
      height: 640
  - file: sessions-top-bar-draft.png
    alt: The top bar of a draft session with its Auto start and Yolo switches
    route: /sessions
    scene: dashboard
    waitFor: text=Draft CSV order export
    viewport:
      width: 1280
      height: 400
    actions:
      - click: text=Draft CSV order export
    crop: "[data-testid=session-top-bar]"
  - file: sessions-sdk-rewind.png
    alt: A sent message in a Claude (SDK) transcript about to be deleted, with the rows after it dimmed and Cancel and Delete buttons
    route: /sessions
    scene: dashboard
    setup:
      - session:
          repo: website
          prompt: Why does the footer overlap the cookie banner?
          title: Cookie banner overlap
          reply:
            - "Both are fixed to the bottom of the page, and the banner's `z-index` is lower than the footer's, so the footer is drawn over it."
            - "Raising the banner to `z-index: 50` keeps it above the footer without affecting the modal, which sits at 100."
          suggestion: Raise the banner's z-index
    waitFor: text="Cookie banner overlap"
    actions:
      - click: text="Cookie banner overlap"
      - click: "[aria-label='Message Claude']"
      - press: Enter
      - hover: text="Raise the banner's z-index" >> nth=-1
      - click: "[aria-label='Delete message and everything after it'] >> nth=0"
    viewport:
      width: 1280
      height: 640
  - file: sessions-sdk-queued.png
    alt: A comment on Claude's reply queued in a Claude (SDK) session while Claude works, with its Edit and Remove buttons
    route: /sessions
    scene: dashboard
    setup:
      - session:
          repo: website
          prompt: Fix the footer overlapping the cookie banner
          title: Raise the cookie banner
          hold: true
          reply:
            - "Both are fixed to the bottom of the page, and the banner's `z-index` is lower than the footer's. I'll raise the banner above it."
    waitFor: text="Raise the cookie banner"
    actions:
      - click: text="Raise the cookie banner"
      - click: "[aria-label='Message Claude']"
      - type: "> I'll raise the banner above it."
      - press: Shift+Enter
      - press: Shift+Enter
      - type: Check the modal still sits above the banner
      - press: Enter
      - hover: text=Check the modal still sits above the banner
    viewport:
      width: 1280
      height: 640
  - file: sessions-sdk-shell.png
    alt: A shell command's output in a Claude (SDK) session, attached to the next message unless dropped with ×
    route: /sessions
    scene: dashboard
    setup:
      - session:
          repo: website
          prompt: Why does the footer overlap the cookie banner?
          title: Footer over cookie banner
          reply:
            - "Both are fixed to the bottom of the page, and the banner's `z-index` is lower than the footer's, so the footer is drawn over it."
            - "Raising the banner to `z-index: 50` keeps it above the footer without affecting the modal, which sits at 100."
          suggestion: Raise the banner's z-index
    waitFor: text="Footer over cookie banner"
    actions:
      - click: text="Footer over cookie banner"
      - click: "[aria-label='Message Claude']"
      - type: "!git log --oneline -3"
      - press: Enter
    viewport:
      width: 1280
      height: 640
  - file: sessions-sdk-recall.png
    alt: A message queued in a Claude (SDK) session taken back into the composer with the up arrow
    route: /sessions
    scene: dashboard
    setup:
      - session:
          repo: website
          prompt: Fix the footer overlapping the cookie banner
          title: Raise the cookie banner
          hold: true
          reply:
            - "Both are fixed to the bottom of the page, and the banner's `z-index` is lower than the footer's. I'll raise the banner above it."
    waitFor: text="Raise the cookie banner"
    actions:
      - click: text="Raise the cookie banner"
      - click: "[aria-label='Message Claude']"
      - type: Check the modal still sits above the banner
      - press: Enter
      - hover: text=queued
      - click: "[aria-label='Message Claude']"
      - press: ArrowUp
    viewport:
      width: 1280
      height: 640
  - file: sessions-session-message.png
    alt: A message from another session's agent in a Claude (SDK) transcript, labelled From session 2 with the agent's name
    route: /sessions
    scene: dashboard
    setup:
      - session:
          repo: website
          prompt: <session-message from="2" agent="calm-otter-2">The footer now sits in its own stacking context. Rebase onto my branch before you raise the cookie banner.</session-message>
          title: Rebase before raising the banner
          reply:
            - "Rebased onto session 2's branch. The banner now only needs `z-index: 50` to clear the footer."
    waitFor: text="Rebase before raising the banner"
    actions:
      - click: text="Rebase before raising the banner"
    viewport:
      width: 1280
      height: 640
  - file: sessions-question-reply.png
    alt: An answered question in a Claude (SDK) transcript, with the question in smaller text above the chosen answer
    route: /sessions
    scene: previews
    setup:
      - answeredQuestion:
          session: Add a dark mode toggle to the settings page
          questions:
            - question: Where should the Dark mode toggle go on the settings page?
              header: Placement
              multiSelect: false
              options:
                - label: Next to the theme picker
                  description: Groups it with the other appearance settings
                - label: In a new Appearance section
                  description: Leaves room for more display options later
          answers: [Next to the theme picker]
    waitFor: text=Dark mode toggle
    actions:
      - click: text=Dark mode toggle
      - hover: text=Where should the Dark mode toggle go
    viewport:
      width: 1280
      height: 640
  - file: sessions-compacted.png
    alt: A Conversation compacted line opened in a Claude (SDK) transcript to show the summary
    route: /sessions
    setup:
      - session:
          repo: website
          prompt: Fix the footer overlapping the cookie banner
          title: Raise the cookie banner
          reply:
            - "The banner's `z-index` is lower than the footer's. I've raised it to 50."
            - "The banner now sits above the footer, and the modal still covers both."
          compaction:
            after: 1
            summary: |
              This session is being continued from a previous conversation.

              1. Primary request:
                 The cookie banner is hidden behind the footer on short pages, and should sit above it.
              2. Files changed:
                 - CookieBanner.module.css: z-index raised from 10 to 50
              3. Next step:
                 Check the modal still covers the banner.
    waitFor: text="Raise the cookie banner"
    actions:
      - click: text="Raise the cookie banner"
      - click: text=Conversation compacted
    viewport:
      width: 1280
      height: 720
---

The session area shows the selected session: the top bar, its terminal or [transcript](#sdk-sessions) and your last message to it, along with its [diff](../sessions-diff/) and [preview panes](../sessions-preview-panes/) when open.

## The top bar

Click the harness conversation id in the top bar to copy it.

::screenshot{file="sessions-top-bar.png"}

On the right, the git change counts open the [diff](../sessions-diff/), and toggles such as **Auto start** apply to draft, bug and refine sessions. **Yolo** on one of these sessions overrides `sessions.yolo` for it alone, and switching it on answers a question or check it is waiting on.

::screenshot{file="sessions-top-bar-draft.png"}

Then its actions, shown only when they apply:

- **Add agent** (:kbd[Alt+Z]) starts another agent in the same working copy, with a prompt you type, so it picks up the work in progress. It is offered while the session is still working.
- **VS Code** (:kbd[Alt+X]) opens the session's working copy in VS Code.
- :icon[RestartAlt] **Restart** ends the agent and resumes its conversation in a fresh process, after asking. Its :icon[ArrowDropDown] dropdown has **Start over**, which discards the conversation and starts a new one with only the session's first prompt.
- :icon[Replay] **Retry** appears on a [run session](../sessions-creating/#run-sessions), running the command again, and on a backlog run that didn't come back after the daemon restarted, starting it again.
- **Star** pins the session to the top of the sidebar. For a backlog run, the star belongs to the item, so it carries over to the item's next session.
- **Transfer** moves a backlog run, or a prompt session with its conversation, to a [linked node](../sessions-linked-nodes/) that has the repo, or from one back to this node. Uncommitted and unpushed changes go with it.
- **Done** (:kbd[Alt+C]), on a backlog item's session, marks the item done and ends the session, along with any dev server started from it. Hold :kbd[Shift] as you click it or press :kbd[Enter] to skip the confirmation.
- **×** closes the session, as on its card.

[Pull request](../pull-requests/), [review](../sessions-pr-review/) and [server](../sessions-creating/#run-sessions) buttons appear for sessions that have them.

Commands an agent runs to act on its own card, such as `/close` and `/rename`, are on [Session commands](../sessions-cli/#slash-commands).

## Skill suggestions

Typing a word starting with `/` in a box whose text goes to the agent lists the skills and commands that match it. :kbd[ArrowUp] and :kbd[ArrowDown] move through the list, :kbd[Tab] or :kbd[Enter] puts the highlighted one in your text, and :kbd[Esc] closes the list. You can also click one.

## The terminal

The terminal is the agent itself, such as Claude Code, running live. You give it prompts, answer its questions and approve its permission requests here, as you would in Claude Code in your own terminal. For a [run session](../sessions-creating/#run-sessions), it shows the command's output.

- :kbd[Mod+C] copies the selected text. With nothing selected, it reaches the session as an interrupt.
- :kbd[Mod+V] pastes.

## SDK sessions

A session on the [Claude (SDK)](../harnesses/#claude-sdk) or [Codex (SDK)](../harnesses/#codex-sdk) harness has no terminal. Its live transcript takes the terminal's place, with a composer under it for your messages, and its top bar carries a badge naming the harness.

::screenshot{file="sessions-sdk.png"}

The model the session is running on shows under the composer; hover it for the model's full id.

In the composer:

- :kbd[Enter] sends. :kbd[Shift+Enter], or :kbd[Enter] straight after a `\`, adds a line break.
- While the field is empty after a turn, it shows the prompt Claude expects you to send next. **Send suggestion**, or :kbd[Enter], sends it as it is, and :kbd[Tab] or :kbd[ArrowRight] fills the field with it to edit first. On the phone, **Send** sends the suggestion shown above the reply field, and tapping the suggestion fills the field with it.
- **Stop**, or :kbd[Esc], interrupts the agent's turn.
- A message sent while the agent is working is queued until the turn ends. Hover a queued message to **Remove** it, or **Edit** it to take it back into the composer. :kbd[ArrowUp] in an empty composer takes back the last queued message.

::screenshot{file="sessions-sdk-queued.png"}

::screenshot{file="sessions-sdk-recall.png"}

Hover one of your sent messages, other than the first, and click :icon[DeleteOutlined] to delete it and everything after it. Claude won't see them again, though files it already changed stay changed.

::screenshot{file="sessions-sdk-rewind.png"}

Click empty space in the transcript to put the cursor in the composer.

🙄 on any of Claude's longer replies asks it to say the same thing again, much more concisely. On an earlier reply, it quotes the start of that reply so Claude knows which one you mean.

Code in a reply has a copy button that copies it whole.

Once you [answer a question](../sessions-preview-panes/#answering-questions), it stays in the transcript above your answer.

::screenshot{file="sessions-question-reply.png"}

When Claude compacts the conversation, the transcript shows a **Conversation compacted** line in place of what Claude summarised it to. Click it to read the summary.

::screenshot{file="sessions-compacted.png"}

Select text in the transcript to comment on it, as in the [diff](../sessions-diff/#commenting).

A message another session's agent sent to this one is labelled **From session** with that session's id and agent name, instead of reading as yours. Click the session id to open its card.

::screenshot{file="sessions-session-message.png"}

### Shell commands

Start a message with `!` to run it as a shell command in the session's working copy, as in Claude Code's bash mode. Its output streams into the transcript without starting a turn, and is attached to your next message to Claude. :kbd[Backspace] in an empty field leaves shell mode.

::screenshot{file="sessions-sdk-shell.png"}

**Stop** on a running command's row, or :kbd[Esc] while it runs, stops it and keeps its output so far. **×** on a finished command's row drops its output so it isn't attached.

## Your last message

In a terminal session, your last prompt shows over the terminal, cut to one line. Hover to read all of it, or click to pin it open. Scrolling over it steps back through your earlier prompts, with a counter showing which one you're on.

## Transcripts

Clicking an entry on the sidebar's [History](../sessions-sidebar/#history) tab shows its transcript here in place of the terminal. Click a tool call in a transcript to see its full command or path.
