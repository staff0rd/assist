import { type SessionClient, sendTo } from "../broadcast";
import type { PeerClients } from "../PeerClients";
import type { NodeLink } from "./NodeLink";

/** Every node connected to this one, whichever of the two opened the link. */
export class ConnectedNodes {
	constructor(
		private readonly links: Map<string, NodeLink>,
		private readonly peers: PeerClients,
	) {}

	client = (node: string): SessionClient | undefined =>
		this.links.get(node)?.peerClient() ?? this.peers.latestFrom(node);

	send(msg: object): void {
		for (const node of new Set([...this.links.keys(), ...this.peers.names()])) {
			const client = this.client(node);
			if (client) sendTo(client, msg);
		}
	}
}
