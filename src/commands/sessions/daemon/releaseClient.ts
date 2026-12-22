import type { SessionClient } from "./broadcast";
import type { ClientHub } from "./ClientHub";
import type { ConnectionTrackers } from "./ConnectionTrackers";
import type { PrPreviewCoordinator } from "./PrPreviewCoordinator";

export function releaseClient(
	client: SessionClient,
	clients: ClientHub,
	prPreview: PrPreviewCoordinator,
	trackers: ConnectionTrackers,
): void {
	clients.delete(client);
	clients.unsubscribeLogs(client);
	prPreview.clearWaiter(client);
	trackers.clear(client);
}
