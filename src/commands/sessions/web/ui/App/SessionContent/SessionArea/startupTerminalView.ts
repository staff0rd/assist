import type { SessionInfo } from "../../../types";

export function startupTerminalView(session: SessionInfo) {
	const { seeding, seedingInstall, sdkWorkflow } = session;
	if (seeding && seedingInstall) return { label: seeding, ...seedingInstall };
	if (!session.sdk || session.status !== "running" || !sdkWorkflow)
		return undefined;
	const { command, startedAt, lines } = sdkWorkflow;
	return {
		label: session.sdkInterrupting ? "Stopping turn…" : `Working · ${command}`,
		startedAt,
		lines,
	};
}
