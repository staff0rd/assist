---
id: github-issues
title: GitHub issues
group: Git and GitHub
order: 6
covers:
  - claude:github
screenshots:
  - file: github-issues-blocked-by.png
    alt: An issue edit in the preview pane adding one Blocked by link and removing another, which is struck through
    route: /sessions
    scene: previews
    setup:
      - issue:
          session: Add a dark mode toggle to the settings page
          title: "Edit #42: Schedule dark mode"
          previousBody: |
            Dark mode turns on at a time the user picks.

            Depends on the colour scheme setting.
          body: |
            Dark mode turns on at a time the user picks.
          metadata:
            - label: Repository
              value: staff0rd/sandbox
            - label: Add blocked by
              value: "#40 Follow the system colour scheme"
              url: https://github.com/staff0rd/sandbox/issues/40
              icon: blocked
            - label: Remove blocked by
              value: "#31 Settings page redesign"
              url: https://github.com/staff0rd/sandbox/issues/31
              icon: blocked
              struck: true
    waitFor: text=Settings page redesign
    viewport:
      width: 1440
      height: 560
    actions:
      - click: text=Dark mode toggle
---

Run `/github` in a session to work with a GitHub issue. Name an issue as `owner/repo#number` or by its URL. When you leave it out, the issue linked to the session's [backlog item](../backlog/) is used.

| Command                          | Does                                                                                      |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| `/github <issue>`                | Opens the issue's description in the [preview pane](../sessions-preview-panes/) to rework |
| `/github view [issue]`           | Shows the issue in the session                                                            |
| `/github create [request]`       | Writes and files a new issue                                                              |
| `/github associate <issue> [id]` | Links the issue to a backlog item, the session's own by default                           |
| `/github update [issue]`         | Comments on the issue with a summary of the session's work                                |
| `/github started [issue]`        | Assigns the issue to you and moves it to In Progress on its project boards                |
| `/github done [issue]`           | Closes the issue                                                                          |
| `/github help`                   | Lists these                                                                               |

Every change to an issue opens in the preview pane for your approval. Drop or paste screenshots onto the pane to attach them, or ask the agent to add one.

## Creating an issue

Run `/github create` and the agent writes the issue from what the session has been discussing, or from what you type after it. Name the repo, labels, milestone, project or assignees in plain words, such as `/github create bug against acme/web, Sprint 3 milestone, Roadmap project`. The agent picks the issue type from the ones the repo's organisation defines.

The new issue opens in the [preview pane](../sessions-preview-panes/#filing-a-github-issue), where you can edit it before approving.

## Blocked by links

Ask the agent to add or remove **Blocked by** links when it creates or edits an issue, such as `/github edit #42 so it's blocked by #40`. They open in the preview with the rest of the change, with any being removed struck through.

::screenshot{file="github-issues-blocked-by.png"}

## Project boards

Adding an issue to a project, and moving it to In Progress, need your GitHub CLI to have the project scope:

```bash
gh auth refresh -h github.com -s project
```
