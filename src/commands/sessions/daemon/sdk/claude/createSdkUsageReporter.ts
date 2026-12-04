import { findSessionJsonlPath } from "../../../shared/findSessionJsonlPath";
import { daemonLog } from "../../daemonLog";
import { sdkUsageSink } from "../sdkUsageSink";

export function createSdkUsageReporter(label: string) {
	let transcriptPath: Promise<string | null> | undefined;
	const transcriptFor = (claudeSessionId: string) => {
		transcriptPath ??= findSessionJsonlPath(claudeSessionId).catch(() => null);
		return transcriptPath;
	};
	return (claudeSessionId: string, usedPct: number | undefined): void => {
		daemonLog(
			`${label} sdk usage: claude session ${claudeSessionId} context ${usedPct ?? "-"}%`,
		);
		const sink = sdkUsageSink();
		if (!sink) return;
		void transcriptFor(claudeSessionId).then((path) =>
			sink.usage(claudeSessionId, path ?? undefined, usedPct),
		);
	};
}
