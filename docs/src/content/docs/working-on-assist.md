---
id: working-on-assist
title: Working on assist
group: Contributing
order: 0
covers: []
screenshots:
  - file: sessions-assist-chord.png
    alt: Session cards showing Draft in assist and Bug in assist beside their × while Ctrl, Alt and Shift are held
    route: /sessions
    setup:
      - sandboxOrigin: https://github.com/staff0rd/assist.git
      - session:
          repo: sandbox
          prompt: Add a dark mode toggle to the settings page
          title: Dark mode toggle
          status: waiting
          reply:
            - The toggle is in place. Should it also follow the operating system's colour scheme?
    waitFor: text=Dark mode toggle
    actions:
      - hover: text=Dark mode toggle
      - down: Control
      - down: Alt
      - down: Shift
    viewport:
      width: 1280
      height: 400
---

## Run from a clone

To work on assist itself, install it from a clone instead of npm. The clone installs its dependencies with [pnpm](https://pnpm.io/installation):

```bash
git clone git@github.com:staff0rd/assist.git
cd assist
pnpm install
npm run build
npm install -g .
```

From then on assist keeps the clone built and up to date (see [Updating assist](../updating/)).

This guide is built from the clone too. It is an Astro Starlight site in `docs/` with its own dependencies: `npm run docs:install` installs them, `npm run docs:build` builds the site into `docs/dist/`, and `npm run docs:preview` serves it on http://localhost:4173, reloading as pages change. Set `DOCS_BASE_PATH=<path>` to build for a site hosted under a sub-path.

To build the iOS app and run it on your iPhone, connect the phone (paired with Xcode) and run `assist run ios:deploy` from the clone on a Mac with Xcode. It builds, installs and launches the app on the first available iPhone; set `IOS_DEVICE` to a device's name or identifier to pick another.

## Let assist update itself as you work

With this set up, every change a session commits ends up running in your installed assist:

1. Sessions run in worktrees with trunk-based work on, so each commit pushes straight to the clone's branch on `origin` instead of raising a PR.
2. The installed clone sees its upstream move, pulls, and runs its `auto-build` run entry.
3. Restart onto the new build from the [Nodes page](../updating/#the-nodes-page).

Turn it on from the clone:

```bash
assist config set worktree.enabled true
assist config set worktree.trunk true
assist config set autoUpdate.enabled true
```

The `auto-build` run entry is what an update runs after pulling. This repo's `assist.yml` already defines it to run `pnpm install`, then the build script. Without one, an update pulls but does not build.

See [Parallel work](../sessions-parallel-work/) for how worktrees and `worktree.trunk` behave, and [Updating assist](../updating/) for how updates are paused, checked and restarted.

## Filing from a session

When a session shows something assist should do better, hold :kbd[Ctrl+Alt+Shift] and every session card shows two buttons by its × on machines with a clone of assist. **Draft in assist** and **Bug in assist** open the [new-session dialog](../sessions-creating/#the-new-session-dialog) in draft or bug mode against that clone, with `From session <id>` filled in for you to finish.

::screenshot{file="sessions-assist-chord.png"}
