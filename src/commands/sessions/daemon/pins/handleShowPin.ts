import { daemonLog } from "../daemonLog";
import type { Handler } from "../routed";
import { showPinForNode } from "./showPinForNode";

export const handleShowPin: Handler = (client, m, d) => {
	const node = m.clients.peers.get(client);
	if (node) showPinForNode(node, client, d);
	else daemonLog("show-pin ignored: not from a named linked node");
};
