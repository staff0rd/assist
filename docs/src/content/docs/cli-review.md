---
id: cli-review
title: assist review
group: CLI
order: 7
covers:
  - cli:review
  - config:review.synthesisHarness
  - cli:review instance
  - config:review.instance.composeFile
  - config:review.instance.services
  - config:review.instance.entry.service
  - config:review.instance.entry.path
  - config:review.instance.logs.services
  - config:review.instance.logs.browser.ignore
  - config:review.instance.auth.strategy
  - config:review.instance.auth.loginScript.script
  - config:review.instance.auth.loginScript.username
  - config:review.instance.auth.loginScript.password
---

## Commands

- `assist review [number]` :badge[internal] [reviews](../sessions-pr-review/) the current branch's pull request, or checks out pull request `number` first. Called by the Review menu.
  - `--refine`, `--apply` and `--high-level` match the menu's modes, and `--no-prompt --submit` matches **Review & post**.
  - `--submit` answers yes to posting by default, and `--no-prompt` skips every question.
  - `--backlog` files the findings as one [backlog](../backlog/) bug, with a phase per finding, instead of posting them.
  - `--force`, `--address-comments` and `--announce` match the menu's options.
  - `--reuse-slices`, with `--high-level`, reopens the review from the slices saved for the pull request's current head without slicing again, matching **Reopen high-level review**.
  - `--checkout-only` checks the pull request out and leaves an idle agent in it, without reviewing.
  - `--verbose` prints a line per step instead of spinners.

- `assist review instance <pr>` :badge[internal] brings pull request `<pr>` up as a throwaway instance from the repo's review compose file, has an agent try the manual testing steps saved by its [high-level review](../sessions-high-level-review/) in a browser, and prints a pass, fail or unsure verdict for each step, with screenshots and a video, before tearing the instance down. `--headed` shows the browser instead of recording it, and `--keep` leaves the instance up. Called by agents trying a pull request's manual testing steps.

## Config

`review instance` starts the pull request from a compose file you provide. Set these keys:

- `review.instance.composeFile`: the compose file, relative to the repo root.
- `review.instance.services`: the services to run from a checkout. The compose file reads each one's checkout folder from `ASSIST_SRC_<SERVICE>`, such as `ASSIST_SRC_WEB`. Each service can set:
  - `port`: the port it listens on in its container. The compose file reads the host port to publish it on from `ASSIST_PORT_<SERVICE>`.
  - `hostPort`: a fixed host port, for example when a sign-in redirect only allows one. Without it, a free port is used.
  - `repo`: the path to your clone of another repo, for a service whose code lives there. If the pull request's description links a pull request in that repo, the service runs that one. Otherwise it runs the repo's default branch.
- `review.instance.entry.service` and `review.instance.entry.path`: the service and path to open.

```bash
assist config set review.instance.composeFile docker-compose.review.yml
assist config set review.instance.services.web.port 3000
assist config set review.instance.services.api.repo ../api
assist config set review.instance.entry.service web
assist config set review.instance.entry.path /app
```

A step fails when a service logs an error while it runs. Each service's `errorPatterns` in `review.instance.logs.services` say what counts as an error (`error`, `exception` and `fatal` by default) and its `ignore` patterns what to let through. `review.instance.logs.browser.ignore` lets through matching browser console errors, page errors and 5xx responses:

```bash
assist config set review.instance.logs.services.api.ignore "favicon,retrying"
assist config set review.instance.logs.browser.ignore "ResizeObserver loop"
```

To try the steps signed in, set `review.instance.auth.strategy` to `login-script`. The script, relative to the repo root, default-exports a function that receives `{ page, url, credentials: { username, password } }` and signs in on the page once; every step then starts signed in:

```bash
assist config set review.instance.auth.strategy login-script
assist config set review.instance.auth.loginScript.script review/login.mjs
assist config set review.instance.auth.loginScript.username reviewer@example.com
assist config set --node review.instance.auth.loginScript.password <password>
```

`review.synthesisHarness` picks the harness, `claude` (the default) or `codex`, that combines the Claude and Codex reviews into one set of findings:

```bash
assist config set review.synthesisHarness codex
```
