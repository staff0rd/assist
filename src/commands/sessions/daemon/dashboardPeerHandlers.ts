import { daemonLog } from "./daemonLog";
import { createDashboardPeering } from "./createDashboardPeering";
import type { Handler } from "./routed";

const fromPeer: Handler = (client, m, d) => {
	const node = m.clients.peers.get(client);
	if (node) createDashboardPeering(m).receive(node, client, d);
	else daemonLog(`${d.type} ignored: not from a named linked node`);
};

export const dashboardPeerHandlers: Record<string, Handler> = {
	"dashboard-use": fromPeer,
	"switch-dashboard": fromPeer,
	"switch-dashboard-result": fromPeer,
};
