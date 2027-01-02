import { type ChildProcess, spawn } from "node:child_process";

export type SpawnResult = {
	child: Pick<ChildProcess, "kill">;
	done: Promise<number>;
};

export function spawnInherit(
	command: string,
	args: string[],
	options: { cwd?: string; env?: Record<string, string> } = {},
): SpawnResult {
	const {
		ASSIST_ACTIVITY_ID: _activityId,
		CLAUDE_CODE_CHILD_SESSION: _childSession,
		CLAUDE_CODE_ENTRYPOINT: _entrypoint,
		...env
	} = process.env;
	const child = spawn(command, args, {
		stdio: "inherit",
		env: { ...env, ...options.env },
		cwd: options.cwd,
	});
	const done = new Promise<number>((resolve, reject) => {
		child.on("close", (code) => resolve(code ?? 0));
		child.on("error", reject);
	});
	return { child, done };
}
