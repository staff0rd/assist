## Authoring the docs site

An [Astro Starlight](https://starlight.astro.build/) site: pages in `src/content/docs/`, images in the separate `staff0rd/assist-docs` repo (see [Images](#images)). Install its dependencies once with `npm run docs:install`.

### Pages

`src/content/docs/<id>.md`, with frontmatter validated by `docsPageSchema` (`src/docs/docsPageSchema.ts`):

- `id` — the file name
- `group` — a sidebar group from `docsNavGroups`; `order` — position within it
- `title`
- `covers` — inventory ids documented: `cli:<command path>`, `claude:<name>`, `config:<key>`, `route:<path>`, `skill:<name>`
- `screenshots` — optional, see below

Each `##` starts a section. Unknown keys, ids or scenes and missing screenshots fail the build. `assist run docs:coverage` fails when any command, skill, config key or route is covered by no page; `npx tsx src/docs/docsCoverage.ts --report` lists the gaps.

### Directives

- `:kbd[Mod+N]` — key caps; `Mod`/`Ctrl`/`Alt`/`Shift` show as ⌘⌃⌥⇧ on macOS, by name elsewhere
- `:status[running]` — session status glyph (`running`, `verifying`, `waiting`, `question`, `check`, `design`, `done`, `error`, `stopped`)
- `:badge[clone]` — card badge (`clone`, `harness`, `serving`, `node`)
- `:icon[OpenInFull]` — a dashboard button icon; register new ones in `src/docs/starlight/renderIcon.ts`
- `::screenshot{file="<file>"}` — places a declared screenshot; an undeclared file, or a declared one never placed, fails the build

### Screenshots

Each `screenshots` entry has `file`, `alt` and one target:

- `route` — a path on the capture web server
- `url` — a live, logged-out `https://github.com/` page with the extension's `content.js` injected and `browser.*` stubbed
- `docsPage` — a page id on a docs preview of a staged copy of this site, with `docsEdits` (`{ find, replace }`) applied to that page as uncommitted changes. Astro needs a newer Node than assist, so run the capture on one Astro accepts
- `extensionPage` — an extension page such as `grant.html?domain=example.com`, opened from the built extension with `browser.*` stubbed; `scriptAllowances` (`{ <host>: <minutes> }`) are the hosts it lists as allowed to run scripts
- `gmailPage` — `capture/gmail/<name>.html` served as `mail.google.com`, with the extension's `content.js` injected

Optional fields: `viewport` (default 1280×800), `theme`, `waitFor`, `crop`, `scene` (named setup steps in `capture/scenes.json`), `setup` (steps run after the scene), `actions` and `highlight` (selectors outlined in the capture). Without `theme` it captures `<file>` and `<file>-dark.png` and the site shows the reader's theme.

`actions`, run before capture: `click: <selector>`, `hover: <selector>`, `press: <key>`, `down: <key>` (holds the key until the capture), `type: <text>`, `drag: { from, to }`, `script: <name>` (runs `capture/github/<name>.js` to fill in what a logged-out page lacks), `wheel: { on, deltaY }` (scrolls the mouse wheel over a selector), `pin: { session, area, pin, label?, phase? }` (sends an unlock PIN for `area` `schema` or `docs` to the app viewing the session with that prompt).

Setup steps:

- `assist: [args]` — run an assist command in the sandbox
- `run: <name>` — start a run session from `capture/assist.yml`
- `sandboxOrigin: <url>` — point the `sandbox` clone's `origin` at `<url>`, such as `https://github.com/staff0rd/assist.git` to make it an assist clone
- `session: { repo, prompt, title?, reply?, status? }` — start a session in `sandbox`, `api` or `website` with status `running`, `waiting` or `done`. It runs as a Claude (SDK) session, as do `command` (`draft`/`bug`) and `assistSession` sessions, since `capture/assist.yml` sets `harness.engine: claude-sdk`. A fake `claude` (`capture/bin/claude`) answers over the SDK protocol with `reply` as the transcript (a `Tool(arg)` line, optionally followed by a `⎿  result` line, becomes a tool call), writes `edits` into the working copy, offers `suggestion` as the next prompt, reports `rateLimits` (`{ five_hour?, seven_day? }`, each `{ usedPercentage, resetsInMinutes }`) as the account's current usage, answers title generation with `title`, fills the context popover from `contextUsage` (the Agent SDK's context usage response), records `compaction` (`{ after, summary }`) as a compaction summary after that many replies, and with `hold: true` never ends the turn; a prompt with no script, such as a backlog run's phase, never ends its turn. `harness: claude` runs it in the terminal harness instead, where the fake prints `reply` as the transcript
- `answeredQuestion: { session, questions, answers }` — the session asks the questions and gets the answers, as `assist sessions decide --answer` takes them
- `browserPrompt: { session, wants }` — the session waits on a Firefox prompt to let assist `wants`, such as `act on example.com`
- `openPr: { repo, number, title, author? }` — an open PR, answered by a fake `gh` (`capture/bin/gh`) for `gh pr list`/`gh pr view`; other `gh` calls fail
- `gh: { match, json }` — fake `gh` prints `json` when its args contain every `match` string; `"{{ago:<n><m|h|d>}}"` becomes that ISO time ago
- `sql: <statements>` — run against the capture database
- `apiStub: { path, json }` — the browser gets `json` for requests to the `/api/...` `path`, any query; `"{{ago:<n><m|h|d>}}"` and `"{{in:<n><m|h|d>}}"` become that ISO time ago or ahead
- `newsFeed: { name, title, items }` — serve an RSS feed of `{ title, hoursAgo, excerpt? }` and `assist news add` it
- `testflight: { bundleId, externalGroup, internalGroup?, team?, testers }` — sets the `testflight.*` keys and answers App Store Connect from a fake server (a fake `op` supplies the key), with `team` `{ email, pending? }` and `testers` `{ email, group: internal|external, state }` (`state` an App Store Connect beta tester state such as `INSTALLED`)
- Preview panes, held open on the session with the given `session` prompt until the state changes: `preview: { session, kind: ask|show, title, body }`, `design: { session, url, title, body }`, `pr: { session, title, what, why, how?, resolves?, prNumber?, draft? }`, `prComment: { session, title, body, prNumber?, titleLink? }` (`titleLink` `{ reference, url }` links `reference` in the title), `proposal: { session, item }` (an `assist backlog propose` payload), `issue: { session, title, body, previousBody?, metadata? }` (a GitHub issue to file, or an edit to one with `previousBody`; metadata `{ label, value, url?, icon?: blocked, struck? }`), `newSession: { session, type: draft|bug|prompt, repo, prompt, yolo?, branch? }` (a hand-off to another repo), `slackReply: { session, channel, thread, body, alsoToChannel? }`, `refine: { session, epic?, stories }` (stories `{ number, repo, title, narrative?, criteria, flags?, openedBody, matchesGitHub? }` to refine), `highLevelReview: { session, prNumber, title, headRef, body, linkedIssues?, criticalPaths?, uiPaths?, files, slices?, manualTesting? }` (slices `{ title, summary, hunks: ["<path>#<index>"] }`, as `--slices` takes) with files `{ path, status, content?, baseContent?, patch? }` (an added file's patch is built from `content`; `baseContent` is the file at the merge-base, so its tests the PR removes show as deleted) and `tests`, the per-file `when`/`it` regrouping `--slices` takes

Screenshots sharing a scene and setup are captured together. Between states the capture repos' working copies are reset, sessions are drained, `~/.assist.yml` is restored, the backlog, backups, usage and repo config tables are emptied, and the web server restarts after a `sandboxOrigin` state or before an `openPr` or `gh` one, since it caches origins and `gh` output.

### Images

`public/screenshots/` and `public/og.png` come from [`staff0rd/assist-docs`](https://github.com/staff0rd/assist-docs) and are ignored here; `docs/images.json` names the commit to use. Building, previewing or capturing fetches that commit when it isn't already here, and keeps images you captured, changed or deleted but haven't published. A deleted image that a page still uses comes back.

Once image changes are approved, and before committing the pages, run `npm run docs:publish-images`. It pushes this worktree's added, changed and removed images on top of the latest `assist-docs` and updates `docs/images.json`; commit that with the pages. It is refused while the docs are locked.

If `docs/images.json` conflicts in a merge, keep whichever commit is later in `assist-docs`: each publish builds on the one before, so the later one has both sides' images.

### Recapture

Before recapturing, run `docker info`. If it fails, do not start the capture: stop and ask the user to start Docker (on WSL, enable the distro under Docker Desktop → Settings → Resources → WSL integration), and wait for them to confirm.

`npm run docs:capture [-- <file.png>...] [--skip-build] [--keep-home]` builds assist and, in a temporary `HOME` with a throwaway Postgres container (Docker), clones of `staff0rd/sandbox` plus local `api` and `website` repos, and the real daemon and web server on a free port, captures with Playwright (`npx playwright install chromium` once). A failed screenshot doesn't stop the run: the page at the failure is saved as `failed-<file>` in the OS temp directory, and the run ends listing every failure. Then publish the changed images.

### Preview

`npm run docs:build` builds into `docs/dist/` (`DOCS_BASE_PATH=<path>` for a sub-path). `npm run docs:preview` serves on port 4173, replacing any existing dev server for the checkout, and reloads tabs as pages change (a tab with an open feedback popover waits for it to close). It restarts itself when a page is added or removed, a page's `group` or `order` changes, a screenshot PNG is added or removed, or `src/docs/` or `capture/scenes.json` changes. Invalid frontmatter shows its error in the browser.

### Feedback

Start the `docs` run entry (`server: docs`, `docs:preview` on 4173) from the dashboard and open it in Firefox with the [assist browser extension](https://staffordwilliams.com/assist/browser-extension/). Select text, type a prompt in the popover and press **Enter**. It arrives, naming the page id, section and source `.md` and quoting the selection, in the live Claude session sharing the docs server's directory: of several, the one that last wrote that page, else the newest; with none, the live session that last wrote the page or anything under `docs/src/`.

## Rules

- **R3** — **CLI-only commands under CLI** — Document a command that only exists on the CLI, with no web UI or slash command driving it, on a page in the CLI nav group, not on a feature area page
- **R4** — **No implementation details** — Describe what a feature does for the user; do not explain which commands, hooks or internals implement it
- **R5** — **Only actionable behaviour** — Document only the actions a user can take and the settings they can change. Leave out anything the app does on its own, whether it shows, asks, warns or prevents something: the user meets it when it happens and needs nothing from the docs to handle it
- **R6** — **Never start docs preview** — Never start the docs preview server; the user runs it, so assume it is already running when asking for a review
- **R7** — **No config scope flags** — Write config examples as `assist config set <key> <value>` with no scope flags, except `--node` for a user (node)-only key, which can't be set without it; explain the repo (git), repo (db), user (node) and user (db) scopes only on the config page
- **R8** — **Internal commands under CLI** — A command that an agent, slash command or hook runs on the user's behalf is internal: mark it with `internalCommand` and document it only on a CLI page with `:badge[internal]` and who calls it, never on a feature area page
- **R13** — **No confirmation prompts** — Do not mention that an action asks for confirmation; at most document how to skip the confirmation
- **R14** — **Toggled settings by key** — For a setting the UI toggles, name only its config key, not an assist config set command
- **R15** — **No failure paths** — Do not document how a command fails or falls back, such as exit codes or what the agent does instead
- **R17** — **No layout narrative** — Do not describe how the screen is laid out or how the layout adapts to the window (beside, below, widths, breakpoints); give a control's position only when the user needs it to find that control
- **R18** — **No lists of places** — Say where a feature applies by the kind of place it covers, not by listing every screen, field or button it shows up in
- **R19** — **No internal logic** — Do not narrate internal logic, such as one control keeping another in sync; state only what the user's action achieves
- **R20** — **No standard navigation** — Do not describe standard navigation, such as clicking or tapping to open, going back, swiping or closing with Esc
