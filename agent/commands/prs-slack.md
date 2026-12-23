---
description: Post a PR's title and URL to the configured Slack channel
---

Post pull request `$ARGUMENTS` to the configured Slack channel. `assist prs announce` owns the message and its approval; you own sending it.

`$ARGUMENTS` is the PR number.

1. Resolve the channel with `assist prs slack-channel`. If it exits non-zero, stop and relay its message to the user. Unless it prints an id, resolve that name to its id with `mcp__claude_ai_Slack__slack_search_channels`, passing `channel_types: "public_channel,private_channel"`. If the query returns no match, or more than one plausible match, stop and ask the user which channel to use — do not guess.
2. Run `assist prs announce <number> --channel-id <id>` in the foreground. When the user already chose to announce this PR it approves the message at once; otherwise it opens a preview for them to approve.
   - **Approved** — it prints the message on its last line.
   - **Rejected** — it exits non-zero with the reason, any inline comments and the message's working file. Address every comment in that file, then preview it with the `assist slack post` command it names, and post the file that command hands back instead.
   - **Superseded** — it was re-run while its preview was pending. Ignore the result and wait for the newer run.
3. Post the approved message verbatim to the channel id with `mcp__claude_ai_Slack__slack_send_message`. Each approval covers one send: if the send fails, run step 2 again for a new one.
4. Capture the message permalink returned by `slack_send_message` and record it against the session's backlog item with `assist backlog record-slack "<permalink>" --title "<title>"`, using the PR title from the message. It prints the item the link was attached to, or that nothing was recorded when there is no current backlog item. Relay a reported failure to the user.
