import { loadConfigFrom } from "../../../../../shared/loadConfigFrom";
import {
	type IdleCompactionSettings,
	idleCompactionSchema,
} from "../../../../../shared/types";
import { daemonLog } from "../../daemonLog";

export function idleCompactionSettings(
	cwd: string | undefined,
): IdleCompactionSettings {
	try {
		return (
			loadConfigFrom(cwd ?? process.cwd()).sessions?.idleCompaction ??
			idleCompactionSchema.parse({})
		);
	} catch (error) {
		daemonLog(`idle compaction config unreadable for cwd=${cwd}: ${error}`);
		return { ...idleCompactionSchema.parse({}), enabled: false };
	}
}
