When asked to commit, use conventional commits: `fix:` (patch), `feat:` (minor), `feat!:` (major).

When adding read-only CLI commands or agent commands (`agent/commands/`, synced to every installed harness), add them to `allowed.cli-reads`.

Do not edit docs or propose docs changes during development; the Refresh docs backlog item updates them after stories ship. Only change docs when the user explicitly asks (R11).

## Asking the user to test

When asking the user to manually test a change, advise whether the **web server**, the **daemon**, or both need to be restarted for the change to take effect (and remind them to reload the browser for frontend changes):

- Frontend / web UI code (`src/commands/sessions/web/ui/`) ships in the React bundle — restart the web server to serve the rebuilt assets, then hard-reload the browser tab.
- Server-side session/daemon code (anything reached by the daemon, e.g. `parseSessionFile`/`discoverSessions` via `daemon/lifecycleHandlers.ts`) is held in memory by the running daemon — restart the daemon to pick it up.

## Config

Config is stored in `.claude/assist.yml` or `assist.yml`, validated with Zod. To add or change a config key:

1. Update the schema in `src/shared/types.ts` (`assistConfigSchema`)
2. Use `loadConfig()` from `src/shared/loadConfig.ts` to read values where needed

To remove a config key, delete it from `assistConfigSchema`, add it to `src/shared/stripLegacyConfigKeys.ts` so existing `assist.yml` files still validate, and drop its `configHelp` entry. Nested `sessions` and `worktree` keys go in `LEGACY_SESSIONS_KEYS` / `LEGACY_WORKTREE_KEYS`; top-level keys are also stripped from each `repos` entry. Entries in `stripLegacyConfigKeys.ts` are kept indefinitely.

### Surfacing config keys in --help

Every command that reads config keys must document them in its `--help` via the `configHelp(command, entries)` helper (`src/shared/configHelp.ts`). Each entry names the key, its setter (an `assist config set <key> ...` line for scalar knobs, or a dedicated command like `assist sql auth` for connections/secrets), and a short note. See `src/commands/registerBranch.ts` for the reference example.

Entries live in a `<area>ConfigHelp.ts` data module next to the command (e.g. `src/commands/branch/branchConfigHelp.ts`), never inline in the `register*.ts` file. Every such module must be spread into `configHelpEntries` in `src/commands/configHelpEntries.ts`, which is what lets the web `/config` page show each key's note and setter without loading the command modules.

The `verify:config-keys` check enforces this: it fails when a leaf key in `assistConfigSchema` is surfaced by no command, when a declared key is not in the schema, or when the keys registered by commands and the keys in `configHelpEntries` disagree. When adding a new config key, surface it with `configHelp` (and remove it from `pendingConfigDocumentation` in `src/commands/verify/pendingConfigDocumentation.ts` if listed there) so the check passes.

## Sessions daemon log

The sessions daemon writes its stdout/stderr (every `daemonLog` call) to `~/.assist/daemon/daemon.log` (`C:\Users\<you>\.assist\daemon\daemon.log` for a native Windows node). When debugging daemon, link, or session behaviour, read this log first. Paths come from `daemonPaths` in `src/commands/sessions/daemon/daemonPaths.ts`.

Each linked node's daemon lines stream over its link and are relayed into this log tagged `[<node>]` (never re-exported to other peers); link lifecycle lines are prefixed `link <name> ws:`. `assist sessions nodes` shows each link's state and last error.

The web server tails this same stream: it keeps a dedicated `subscribe-logs` connection (`web/streamDaemonLogs.ts`) that echoes every daemon line — including relayed `[<node>]` lines — to its own stdout, so `assist.log` shows the daemon's logs plus the web server's own output. The project-switch tray (`/mnt/c/git/project-switch`) runs a list of web servers (`webservers` in `~/.project-switch.yml`), each `wsl` or `native`, with its own port; a `native` web server on Windows starts the Windows daemon itself. Each has its stdout/stderr redirected to `%LOCALAPPDATA%\project-switch\assist-<name>.log` (WSL path `/mnt/c/Users/<you>/AppData/Local/project-switch/assist-<name>.log`; the legacy single `webserver` key logs to `assist.log`), which is what its "View logs" item tails. Each such log is therefore a superset of its node's `daemon.log` plus web-server stdout.

### Linked nodes

Start with `assist sessions nodes doctor [name]`: it probes each hop and names the first broken one with a remediation. Then read the peer's side with `assist sessions nodes logs <name>`. A forwarded launch logs `trace=<id>` in both daemons' logs, and a `?node=` panel request logs it in both web servers' stdout (`link <name> http:` on the viewer, `link-from <node> http:` on the peer; successful `/api/git-status` and `/api/updates` polls are not logged), so grep the id on each node to follow one request end to end.

## Rules

- **R1** — Do not document what is implicit — state only what the reader could not infer.
- **R10** — **Deploy iOS builds yourself** — Before asking the user to test an iOS app change, run `assist run ios:deploy` to build, install and launch it on the connected iPhone yourself; never tell the user to build, open or run it.
- **R11** — **Docs need explicit approval** — Change docs only when the user explicitly asks, and get their explicit approval of the change before committing it
- **R16** — **Commit before manual tests** — Commit the change before asking the user to manually test it.
- **R21** — **Structured config values** — Model a config value with its own named key in a nested object or a map keyed by the thing it configures, never packed into a string (no `repo:2`-style suffixes or mini-syntax)

Directories with their own `## Rules`: `docs/`, `src/commands/extension/`, `src/commands/sessions/web/ui/`
