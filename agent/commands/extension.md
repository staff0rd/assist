---
description: Install the assist browser extension in Firefox Developer Edition
---

The extension runs unsigned, from the build assist packs on this machine, so it needs [Firefox Developer Edition](https://www.mozilla.org/firefox/developer/). There is no download link.

Run:

```
assist extension
assist extension firefox setup
```

The first packs the current build. The second writes the policy that installs it with signature checks off. If either fails, report its message and stop. Never pass `--profile` unless the user names a profile to move: it is one-way.

Then tell the user to restart Firefox Developer Edition to install it. `assist update` packs each later build.
