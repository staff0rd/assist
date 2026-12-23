import type { ClientHub } from "../ClientHub";
import { createDashboardPeering } from "../createDashboardPeering";
import type { SwitchHost } from "../showInLocalDashboard";
import { NodeLinks } from "./NodeLinks";

export function createNodeLinks(
	host: SwitchHost & { clients: ClientHub },
	onSessionsChanged: () => void,
): NodeLinks {
	const links = new NodeLinks(
		host.clients,
		onSessionsChanged,
		createDashboardPeering(host),
	);
	host.trackers.dashboards.onLocalUse = (use) => links.connected.send(use);
	return links;
}
