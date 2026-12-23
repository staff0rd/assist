import type { HandoffMode } from "./planHandoffLaunch";

export function reportHandoffStarted(
	{ mode, cwd, branch }: { mode: HandoffMode; cwd: string; branch?: string },
	sessionId: string,
	prompt: string,
): void {
	const on = branch ? ` on branch ${branch}` : "";
	console.log(
		`Started ${mode} session ${sessionId} in ${cwd}${on} with prompt:\n`,
	);
	console.log(prompt);
}
