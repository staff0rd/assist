import type { ConfigHelpEntry } from "../../shared/configHelp";

export const sessionsConfigHelp: ConfigHelpEntry[] = [
	{
		key: "sessions.nodeName",
		setter: "assist config set sessions.nodeName <name> --node",
		note: "this install's node label, shown in the web UI hamburger menu and reported by /api/health (default: OS hostname, with -wsl under WSL)",
	},
	{
		key: "sessions.nodeVersion",
		setter: "assist config set sessions.nodeVersion 24.22.1 --node",
		note: "node the web server and daemon run on, re-executing onto it at start when the launching shell resolved another; harness CLIs (claude, codex, pi) the daemon spawns resolve from its global bin. A version or range found under fnm, nvm or volta, or a path to a node binary or install dir (default: whichever node launched assist)",
	},
	{
		key: "sessions.node",
		setter: "assist config set sessions.node <node> --repo",
		note: "pin a repo's sessions to one node: every create, assist, run or resume for the repo is rerouted to that node's own clone, whatever node was requested, and fails (never falls back to local) when the node is unavailable or has no clone",
	},
	{
		key: "sessions.includeCommittedChanges",
		setter: "assist config set sessions.includeCommittedChanges false --node",
		note: "default on: session card counts, /diff and the diff scope picker span the commits recorded against the session's backlog item as well as uncommitted work, so they survive the agent committing. Set false to show only uncommitted changes",
	},
	{
		key: "sessions.maxLive",
		setter: "assist config set sessions.maxLive 24 --node",
		note: "ceiling on concurrent live sessions one daemon holds; spawning past it is refused, and restore respawns at most this many persisted sessions (default: 24)",
	},
	{
		key: "sessions.cleanLeftovers",
		setter: "assist config set sessions.cleanLeftovers false --node",
		note: "default on: reaping a worktree removes Docker containers bind-mounting inside it, and each daemon restart deletes reaped worktree paths that reappeared with no .git (through Docker when root-owned; deferred to the next restart and listed in `assist sessions nodes doctor` while Docker is unreachable). Set false to skip both",
	},
	{
		key: "sessions.newSessionMode",
		setter: "assist config set sessions.newSessionMode bug --node",
		note: "default mode pre-selected in the Ctrl+N new session dialog: draft | bug | prompt | design (default: draft)",
	},
	{
		key: "sessions.cardMode",
		setter: "assist config set sessions.cardMode true --node",
		note: "default off: the web Sessions page shows a board of cards (Needs you, Working) instead of the session sidebar and terminal. Also toggled from Card mode in the hamburger menu",
	},
	{
		key: "sessions.textSizeOffset",
		setter: "assist config set sessions.textSizeOffset 2 --node",
		note: "px added to every font size in the web session cards and claude-sdk transcript, -4 to 8 (default: 0). Also set from Text size in the hamburger menu",
	},
	{
		key: "sessions.yolo",
		setter: "assist config set sessions.yolo true",
		note: "default off: the daemon answers an ask-question form itself, without showing it, when every question is single-select with a (Recommended) option, picking those options, approves a proposed backlog item or plan update (starting its run only when Auto start is on), and marks a manual check raised during Review Works; a backlog run whose criteria all pass completes Review itself and its session dismisses. Set globally or per repo (--repo)",
	},
	{
		key: "sessions.idleCompaction.enabled",
		setter: "assist config set sessions.idleCompaction.enabled false",
		note: "default on: the daemon sends /compact to a Claude (SDK) session left idle past idleMinutes with context at or over minTokens, so its next message sends a summary before the 1-hour prompt cache expires. Set globally or per repo (--repo)",
	},
	{
		key: "sessions.idleCompaction.idleMinutes",
		setter: "assist config set sessions.idleCompaction.idleMinutes 50",
		note: "minutes a Claude (SDK) session must sit idle after its last turn before it is compacted (default: 50)",
	},
	{
		key: "sessions.idleCompaction.minTokens",
		setter: "assist config set sessions.idleCompaction.minTokens 100000",
		note: "context tokens a Claude (SDK) session must hold for idle compaction to run (default: 100000)",
	},
	{
		key: "worktree.enabled",
		setter: "assist config set worktree.enabled true --repo",
		note: "opt in per repo: every session spills into a fresh adjacent <clone>-N worktree and the clone itself is never allocated; only inPlace launches (e.g. PR Review) and agents joining a stream stay in their tree (default off)",
	},
	{
		key: "worktree.trunk",
		setter: "assist config set worktree.trunk true --repo",
		note: "trunk-based: a worktree's branch tracks origin/<the clone's branch>, or that branch's upstream on origin when origin has no branch of that name, so commits land on the mainline (default off: a worktree starts off the remote default with no mainline tracking, so the session raises its own branch and PR)",
	},
	{
		key: "worktree.root",
		setter: "assist config set worktree.root ~/git --repo",
		note: "optional; parent dir for <clone>-N worktrees (default: the clone's parent)",
	},
	{
		key: "worktree.install",
		setter: "assist config set worktree.install true --repo",
		note: 'per-worktree dep install: true auto-detects the package manager (npm ci when a package-lock.json exists), or give an explicit command; false to skip; or a JSON list of paths (e.g. \'[".","packages/ui"]\') to auto-detect and install in each, in order, stopping at the first failure',
	},
	{
		key: "worktree.commitBeforePhaseEnd",
		setter: "assist config set worktree.commitBeforePhaseEnd true --repo",
		note: "phase prompts run /commit once verify passes — before asking the user to perform manual checks, or before phase-done when the phase has none — so work is not left uncommitted in a reapable worktree (default off)",
	},
	{
		key: "worktree.copy",
		setter:
			"assist config set worktree.copy .env,.claude/settings.local.json --repo",
		note: "gitignored files copied into a new worktree so it can build/run",
	},
];
