---
title: Using the browser
when: chromeOff
---

To open, read, test or screenshot a web page, including a locally running site, use `assist browser`: it drives a Firefox profile kept for agents through the assist extension, with sign-ins of its own that are kept for next time. Use it instead of any other browser tool or skill, such as Claude in Chrome or Playwright, unless the user asks for that one. Start with `assist browser status`, and see `assist browser --help` for the commands. If the agent profile is not connected, run `assist browser open`; if that fails, tell the user rather than switching to another browser or browser tool.

Pass `--browser <id>`, which reaches the user's own browser and any other profile, only when the user asks for help on a page they have open, or a rule names another profile. Never pass it because the agent profile is not connected or not signed in: ask the user to sign in there instead.

When a page needs a sign-in, open its sign-in form and run `assist browser signin`. In a web session the user gives the details in the session's preview pane, and assist fills and submits the form, including any one-time code; you are told only whether it worked. Never ask for a password or code in chat, read one from 1Password yourself, or type one into the page. It waits for the user as below.

The first time a command needs a new site, and for every script or screenshot not yet allowed, the user is asked in the session's preview pane and in Firefox. The command then exits with 75 and says so: it has not failed. End your turn and do nothing else; however long the user takes, its output and exit code arrive as your next message. Don't run it again or start other browser commands meanwhile. If the request closed without an answer, don't assume one, and don't ask again unless the user wants you to.
