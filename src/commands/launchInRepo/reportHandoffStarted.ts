import type { HandoffMode } from "./HandoffMode";
import type { ApprovedHandoff } from "./planHandoffLaunch";

export function reportHandoffStarted(
	{ mode, cwd, branch }: { mode: HandoffMode; cwd: string; branch?: string },
	sessionId: string,
	{ prompt, settings }: ApprovedHandoff,
): void {
	const { startOn } = settings ?? {};
	const where = startOn ? `${startOn.cwd} on ${startOn.node}` : cwd;
	const on = branch ? ` on branch ${branch}` : "";
	console.log(
		`Started ${mode} session ${sessionId} in ${where}${on} with prompt:\n`,
	);
	console.log(prompt);
}
