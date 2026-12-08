import type { ConfigHelpEntry } from "../../shared/configHelp";

export const autopilotConfigHelp: ConfigHelpEntry[] = [
	{
		key: "autopilot.intervalMinutes",
		setter: "assist config set autopilot.intervalMinutes 60 --repo",
		note: "minutes between scheduled autopilot launches in this repo; nothing is scheduled while it, autopilot.prompt or autopilot.node is unset",
	},
	{
		key: "autopilot.prompt",
		setter: "assist config set autopilot.prompt /helm --repo",
		note: "prompt each scheduled autopilot session starts with",
	},
	{
		key: "autopilot.node",
		setter: "assist config set autopilot.node <node name> --repo",
		note: "the one node (sessions.nodeName, else its hostname) whose daemon runs this repo's schedule; unset means no node runs it",
	},
	{
		key: "autopilot.context",
		setter:
			"assist config set autopilot.context CLAUDE.md,docs/strategy.md --repo",
		note: "files assist autopilot context prints in full at the start of each tick",
	},
	{
		key: "autopilot.journal",
		setter: "assist config set autopilot.journal docs/journal.md --repo",
		note: "newest-first journal of `## ` entries; assist autopilot context prints only its newest 3",
	},
	{
		key: "autopilot.contextBudget",
		setter: "assist config set autopilot.contextBudget 30000 --repo",
		note: "estimated tokens (bytes / 4) assist autopilot context may print before it raises alert context-over-budget; default 30000",
	},
	{
		key: "autopilot.statusCommand",
		setter: 'assist config set autopilot.statusCommand "pnpm status" --repo',
		note: "command whose output is the current state /autopilot judges each tick",
	},
	{
		key: "autopilot.predictionsCommand",
		setter:
			'assist config set autopilot.predictionsCommand "pnpm predictions" --repo',
		note: 'command printing JSON [{ "id", "status": "pending" | "pass" | "fail", "detail" }]; the daemon launches a tick as soon as a prediction moves from pending to pass or fail',
	},
	{
		key: "autopilot.predictionsPollMinutes",
		setter: "assist config set autopilot.predictionsPollMinutes 5 --repo",
		note: "minutes between runs of autopilot.predictionsCommand; default 5",
	},
];
