import { spawnPty } from "./spawnPty";

type SpawnRunOpts = {
	name: string;
	sessionId: string;
	args?: string[];
	cwd?: string;
};

export function spawnRun(opts: SpawnRunOpts) {
	return spawnPty(
		["assist", "run", opts.name, ...(opts.args ?? [])],
		opts.cwd,
		undefined,
		{ ASSIST_RUN_SESSION_ID: opts.sessionId },
	);
}
