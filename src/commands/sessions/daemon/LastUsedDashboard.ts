import { type SessionClient, sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { type DashboardOwner, DashboardUseTimes } from "./DashboardUseTimes";

const NEVER_USED = 0;
// why: an unused dashboard here is preferred over an unused one on a linked node
const NEVER_USED_ON_NODE = -1;

export type DashboardUse = {
	type: "dashboard-use";
	open: boolean;
	usedMsAgo?: number;
};

/** The open dashboards, here and on linked nodes, by when the user last used each. */
export class LastUsedDashboard {
	private readonly usedAt = new DashboardUseTimes();
	private readonly switchableNodes = new Set<string>();

	/** Set once there are links to tell of each change here. */
	onLocalUse: (use: DashboardUse) => void = () => {};

	get = () => this.usedAt.latest();
	local = () => this.usedAt.latestLocal();

	/** Whether the node has announced its dashboards, which versions without switching never do. */
	canSwitch = (node: string): boolean => this.switchableNodes.has(node);

	opened(client: SessionClient, usedMsAgo?: number): void {
		this.record(
			client,
			usedMsAgo === undefined ? NEVER_USED : Date.now() - usedMsAgo,
		);
		daemonLog(
			`dashboard opened: ${usedMsAgo === undefined ? "not used yet" : `used ${Math.round(usedMsAgo / 1000)}s ago`} (${this.usedAt.localCount()} open)`,
		);
		this.onLocalUse(this.localUse());
	}

	used(client: SessionClient, at = Date.now()): void {
		this.record(client, at);
		this.onLocalUse(this.localUse());
	}

	forget(client: SessionClient): void {
		if (!this.usedAt.delete(client)) return;
		daemonLog(`dashboard closed (${this.usedAt.localCount()} open)`);
		this.onLocalUse(this.localUse());
	}

	/** What this node tells linked nodes; an age rather than a time, as their clocks differ. */
	localUse(): DashboardUse {
		const client = this.local();
		const at = client && this.usedAt.get(client);
		return {
			type: "dashboard-use",
			open: client !== undefined,
			...(at !== undefined &&
				at !== NEVER_USED && { usedMsAgo: Date.now() - at }),
		};
	}

	announcedBy(node: string, open: boolean, usedMsAgo?: number): void {
		if (!this.switchableNodes.has(node))
			daemonLog(`dashboards on ${node} can be switched from here`);
		this.switchableNodes.add(node);
		if (open)
			return this.record(
				node,
				usedMsAgo === undefined ? NEVER_USED_ON_NODE : Date.now() - usedMsAgo,
			);
		if (this.usedAt.delete(node))
			daemonLog(`no dashboard open on ${node} any more`);
	}

	/** Activity relayed by a node, the only sign of use from one that does not announce it. */
	activityFrom(node: string): void {
		if (!this.canSwitch(node)) this.record(node, Date.now());
	}

	private record(owner: DashboardOwner, at: number): void {
		const previous = this.get();
		// why: delete-then-set so the latest report wins when two share a millisecond
		this.usedAt.delete(owner);
		this.usedAt.set(owner, at);
		if (!previous || previous === owner || this.get() !== owner) return;
		// why: dashboards throttle their reports, so the one that lost its place must know to report the moment it is used again; a linked node's learns it from that node
		if (typeof previous !== "string")
			sendTo(previous, { type: "dashboard-superseded" });
		daemonLog(
			`dashboard in use changed${typeof owner === "string" ? ` to one on ${owner}` : ""}`,
		);
	}
}
