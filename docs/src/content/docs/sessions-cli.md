---
id: sessions-cli
title: Session commands
group: Sessions
order: 4
covers:
  - claude:close
  - claude:rename
  - claude:run-logs
  - claude:wrap-up
screenshots:
  - file: sessions-switch.png
    alt: A session asked to switch to another one, which it has done with assist sessions switch
    route: /sessions
    scene: dashboard
    setup:
      - session:
          repo: website
          prompt: Switch me to the session paginating orders
          title: Switch to orders pagination
          reply:
            - "Bash(assist sessions switch 4)"
            - "⎿  Switched to session 4: Paginate orders endpoint"
            - "You're now on **Paginate orders endpoint**."
    waitFor: text="Switch to orders pagination"
    actions:
      - click: text="Switch to orders pagination"
    viewport:
      width: 1280
      height: 560
---

## Working with other sessions

Ask any agent to work with another session, naming it by its number or by what it's about:

- **Switch to it**: the dashboard you used last shows it, on your phone too.
- **Message it**: the agent sends it a prompt, which its transcript labels as [coming from that session](../sessions-session-area/#sdk-sessions).
- **Check on it**: the agent reads its recent output or its open previews.
- **Answer for you**: the agent approves, rejects or answers a preview that is waiting there.

::screenshot{file="sessions-switch.png"}

## Slash commands

Ask the agent in a session to act on its own card with these slash commands:

- `/rename [title]` retitles the card, inferring a title from the conversation when you give none. The new title beats both the generated title and the backlog item's name for the rest of the session's life.
- `/close` has the agent judge whether its work is finished and, only if so, end the session and reap its worktree, subject to the unpushed-work rule.
- `/wrap-up [expectations]` has the agent check the conversation and working copy for anything still outstanding, such as uncommitted changes or an unanswered question. With nothing left it ends the session; otherwise it lists the leftovers on the card and keeps it open. Expectations such as `commit everything, no PRs` tell it what to finish first.
- `/run-logs [session-id|group]` has the agent read and summarise another session's output: the repo's live dev server by default or for a server group, or any session on this node by id.
