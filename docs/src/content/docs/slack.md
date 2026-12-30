---
id: slack
title: Slack
group: Integrations
order: 4
covers:
  - claude:slack-post
  - config:slack.channel
screenshots:
  - file: slack-thread-reply.png
    alt: A Slack thread reply in the preview pane, with a link to the thread in its title and Also send to channel ticked
    route: /sessions
    scene: previews
    setup:
      - slackReply:
          session: Add a dark mode toggle to the settings page
          channel: "#team"
          thread: https://example.slack.com/archives/C0123456789/p1797439070645859
          body: |
            The settings page now has a **Dark mode** toggle. It follows your operating system until you pick a scheme.
          alsoToChannel: true
    waitFor: text=Also send to channel
    viewport:
      width: 1440
      height: 560
    actions:
      - click: text=Dark mode toggle
---

Run `/slack-post` to have the agent write a Slack message and post it for you:

```text
/slack-post #team summary of what we shipped today
```

The message opens in the [preview pane](../sessions-preview-panes/) first. Approve it and it's posted; reject it with a reason or inline comments and the agent revises it. Ask for several messages and they're posted as a thread, each previewed in turn, once you've approved them all.

Pass `--thread` with a message's link to reply in its thread instead. Tick **Also send to channel** in the preview to post the reply to the channel as well, or add `--also-to-channel` to have it ticked already.

::screenshot{file="slack-thread-reply.png"}

`/slack-post` posts through Claude's Slack connector, so connect it to your workspace first.

## Default channel

Leave out the channel and the message goes to `slack.channel`:

```bash
assist config set slack.channel "#team"
```
