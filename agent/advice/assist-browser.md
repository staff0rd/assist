---
title: Using the browser
when: chromeOff
---

To open, read, test or screenshot a web page, including a locally running site, use `assist browser`: it drives a Firefox profile kept for agents through the assist extension, with sign-ins of its own that are kept for next time. Use it instead of any other browser tool or skill, such as Claude in Chrome or Playwright, unless the user asks for that one. Start with `assist browser status`, and see `assist browser --help` for the commands. If the agent profile is not connected, run `assist browser open`; if that fails, tell the user rather than switching to another browser or browser tool.

Pass `--browser <id>`, which reaches the user's own browser and any other profile, only when the user asks for help on a page they have open, or a rule names another profile. Never pass it because the agent profile is not connected or not signed in: ask the user to sign in there instead.
