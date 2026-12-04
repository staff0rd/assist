---
id: review-comments
title: Address Comments
group: Git and GitHub
order: 4
covers:
  - claude:review-pr-comments
  - claude:comment
  - claude:forward-comments
screenshots:
  - file: review-comments-reply.png
    alt: A won't-fix reply to a review comment in the preview pane, its title linking the comment number to GitHub
    route: /sessions
    scene: previews
    setup:
      - prComment:
          session: Add a dark mode toggle to the settings page
          title: "Won't fix comment #2481937205"
          titleLink:
            reference: "#2481937205"
            url: https://github.com/staff0rd/sandbox/pull/14#discussion_r2481937205
          prNumber: 14
          body: The toggle keeps its own label so screen readers announce it on its own. Moving it into the theme picker's group would drop that.
    waitFor: text=Won't fix comment
    viewport:
      width: 1440
      height: 620
    actions:
      - click: text=Dark mode toggle
---

## Addressing review comments

**Address Comments**, in the [Review menu](../sessions-pr-review/#choosing-a-review), starts an agent on the pull request's unresolved review threads. For each thread it shows the comment and the code it is on, and recommends whether to address it, with the fix or the reason not to. You choose:

- **Address the comment** — the agent makes the fix and commits it, then replies on the thread with a link to that commit and resolves it.
- **Do not address** — the agent replies on the thread with a one-line reason it won't be fixed and resolves it.
- **Skip** — the thread is left as it is.

The agent also reads each review's overall comment and splits it into the points that need work, leaving out any an inline thread already covers. You decide on each point the same way, and once a review's points are done the agent posts one reply listing what was fixed, with commit links, and what won't be fixed and why. A review it has replied to isn't brought up again.

Picking an option carries it out on GitHub; there is nothing left to post afterwards. In a session, each reply opens in the [preview pane](../sessions-preview-panes/#previewing-a-pull-request) for approval first, with the comment's number in its title linking to the comment on GitHub.

::screenshot{file="review-comments-reply.png"}

| Mode                    | How you decide                                                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| Address Comments        | Every thread up front, then each addressed thread gets its own commit and they are pushed together |
| Address Comments (auto) | The agent decides, asking only about threads it isn't sure of, and sums up after                   |

In a session already on the pull request's branch, run `/review-pr-comments`, with `--auto` for auto mode. Add `--announce <number>` to [post the pull request to Slack](../pull-requests/#announcing-in-slack) once every thread is handled.

## Posting review comments

When an agent has listed problems it found, such as from a review you asked for in a session, run `/comment <numbers>`, such as `/comment 1,3`, to post those items as line comments on the current branch's pull request.

To post review feedback you copied from Slack or elsewhere, run `/forward-comments <github-username>` and paste the feedback after it. The agent posts each point as a line comment quoting the reviewer, after you confirm where each goes.
