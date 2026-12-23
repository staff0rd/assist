import type { Handler } from "./routed";

export const handleUserActivity: Handler = (client, m, d) => {
	const fromPeer = m.clients.isPeer(client);
	m.clients.userActivity.record(fromPeer ? "linked node's web UI" : "web UI");
	if (fromPeer) return;
	if (d.hover !== true) m.trackers.dashboards.used(client);
	m.links.relayUserActivity(d.nodes);
};
