import { loadLinkSpecs } from "../../shared/loadLinkSpecs";
import { resolveNodeName } from "../../shared/resolveNodeName";
import { broadcast, type SessionClient, sendTo } from "../broadcast";
import type { ClientHub } from "../ClientHub";
import { PinRelay } from "../pins/PinRelay";
import { broadcastHistory } from "./broadcastHistory";
import { ConnectedNodes } from "./ConnectedNodes";
import type { DashboardPeering } from "./DashboardPeering";
import { linkDeps, type NodeLinksOptions } from "./linkDeps";
import type { NodesMessage } from "./LinkStatus";
import { NodeLink } from "./NodeLink";
import { reconcileLinks } from "./reconcileLinks";
import { relayLinkUserActivity } from "./relayLinkUserActivity";
import { routeToLink } from "./routeToLink";

export class NodeLinks {
	private readonly links = new Map<string, NodeLink>();
	private options: NodeLinksOptions = {};
	readonly pins = new PinRelay();
	readonly connected: ConnectedNodes;

	constructor(
		private readonly clients: ClientHub,
		private readonly onSessionsChanged: () => void,
		private readonly dashboards: DashboardPeering,
	) {
		this.connected = new ConnectedNodes(this.links, clients.peers);
	}

	configure(options: NodeLinksOptions): void {
		this.options = options;
	}

	reload(): void {
		const specs = this.options.specs?.() ?? loadLinkSpecs();
		const deps = linkDeps(this.options, {
			viewers: () => this.clients.viewers(),
			onSessionsChanged: this.onSessionsChanged,
			onStateChanged: this.broadcastNodes,
			onHistoryChanged: () =>
				void broadcastHistory(() => this.clients.viewers(), this.history()),
			onLimits: this.clients.relayPeerLimits,
			pins: this.pins,
			dashboards: this.dashboards,
		});
		reconcileLinks(this.links, specs, (spec) => new NodeLink(spec, deps));
		this.onSessionsChanged();
		this.broadcastNodes();
	}

	private all = () => [...this.links.values()];
	localNode = () => this.options.localNode?.() ?? resolveNodeName();

	sessions = () => this.all().flatMap((link) => link.sessions());

	replayScrollback(client: SessionClient): void {
		for (const link of this.all()) link.replayScrollback(client);
	}

	history = async () =>
		(await Promise.all(this.all().map((link) => link.history()))).flat();

	nodes = (): NodesMessage => ({
		type: "nodes",
		local: this.localNode(),
		links: this.all().map((link) => link.status()),
	});

	isConnected = (node: string): boolean =>
		this.links.get(node)?.status().state === "connected";

	private broadcastNodes = () =>
		broadcast(this.clients.viewers(), this.nodes());

	sendNodes = (client: SessionClient) => sendTo(client, this.nodes());

	route(client: SessionClient, data: Record<string, unknown>): boolean {
		if (this.clients.isPeer(client)) return false;
		return routeToLink(this.links, this.localNode(), client, data);
	}

	relayUserActivity(nodes: unknown): void {
		relayLinkUserActivity(this.links, nodes);
	}

	viewerLeft(client: SessionClient, viewerId: string): void {
		if (this.clients.isPeer(client)) return;
		for (const link of this.all()) link.viewerLeft(viewerId);
	}

	dispose(): void {
		for (const link of this.all()) link.dispose();
		this.links.clear();
	}
}
