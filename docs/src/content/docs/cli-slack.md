---
id: cli-slack
title: assist slack
group: CLI
order: 24
covers:
  - cli:slack post
---

## Commands

- `assist slack post [channel] --body <markdown>` :badge[internal] opens a message bound for a Slack channel, `slack.channel` by default, in the [preview pane](../sessions-preview-panes/) for approval, without posting it. Called by [`/slack-post`](../slack/), which posts the approved messages.
  - `--body -` reads the message from stdin.
  - `--parts <files...>` previews the messages of a thread one after another.
  - `--channel-id <id>` gives the channel's Slack id when the channel is a name.
  - `--thread <ts-or-permalink>` replies in a thread.
  - `--also-to-channel` starts **Also send to channel** ticked.
