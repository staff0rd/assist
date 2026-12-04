import { daemonLog } from "../../daemonLog";

export const idleMinutesText = (ms: number) => (ms / 60_000).toFixed(1);

export function createCompactionLog(label: string) {
	let compacting: { startedAt: number; tokensBefore: number } | undefined;
	return {
		started: (tokens: number) => {
			compacting = { startedAt: Date.now(), tokensBefore: tokens };
		},
		completed: (tokens: number) => {
			if (!compacting) return;
			const seconds = ((Date.now() - compacting.startedAt) / 1000).toFixed(1);
			daemonLog(
				`${label} idle compaction completed in ${seconds}s, context ${compacting.tokensBefore} -> ${tokens} tokens`,
			);
			compacting = undefined;
		},
	};
}
