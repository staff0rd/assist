---
title: Session IDs
when: always
---

When the user names a session by number ("session 40", or a bare session number), it is an ID from `assist sessions list`, not anything `ListAgents` shows. Run `assist sessions list`, find that ID's row, and use its AGENT column as the SendMessage `to` name, or pass the ID directly to `assist sessions send`, `assist sessions output` or `assist sessions previews`.

When the user asks to be switched to, shown or taken to a session, run `assist sessions switch <id>`: it opens that session in the dashboard they used last, at once. Run it only when they ask; never switch, or offer to, unprompted.
