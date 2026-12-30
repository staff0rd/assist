import type { SessionClient } from "./broadcast";
import type { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import { restartAndNotify } from "./restartAndNotify";
import type { RestartResult } from "./restartManagedSession";
import type { OnStatusChange, Session } from "./types";

export function restartAndClosePreviews(
	sessions: Map<string, Session>,
	prPreview: PrPreviewCoordinator,
	id: string,
	clients: Set<SessionClient>,
	onStatusChange: OnStatusChange,
	notify: () => void,
	fresh = false,
	keepYolo = false,
): RestartResult {
	const result = restartAndNotify(
		sessions,
		id,
		clients,
		onStatusChange,
		notify,
		fresh,
		keepYolo,
	);
	if (result.ok)
		prPreview.closeAll(
			id,
			fresh ? "session started over" : "session restarted",
		);
	return result;
}
