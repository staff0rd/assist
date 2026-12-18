import { requestRestart } from "./daemon/requestRestart";

export async function restartSessions(
	ids: string[],
	options: { fresh?: boolean } = {},
): Promise<void> {
	const fresh = options.fresh === true;
	for (const id of ids) {
		const result = await requestRestart(id, fresh).catch((error: unknown) => ({
			ok: false,
			reason: error instanceof Error ? error.message : String(error),
		}));
		if (result.ok)
			console.log(`Session ${id} ${fresh ? "started over" : "restarted"}.`);
		else {
			console.error(`Session ${id}: ${result.reason ?? "restart failed"}`);
			process.exitCode = 1;
		}
	}
}
