import { type SessionClient, sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";

const NEVER_USED = 0;

/** The connected dashboards, by when the user last used each. */
export class LastUsedDashboard {
	private readonly usedAt = new Map<SessionClient, number>();

	get(): SessionClient | undefined {
		let last: SessionClient | undefined;
		let lastAt = Number.NEGATIVE_INFINITY;
		for (const [client, at] of this.usedAt)
			if (at >= lastAt) {
				last = client;
				lastAt = at;
			}
		return last;
	}

	opened(client: SessionClient, usedMsAgo?: number): void {
		this.record(
			client,
			usedMsAgo === undefined ? NEVER_USED : Date.now() - usedMsAgo,
		);
		daemonLog(
			`dashboard opened: ${usedMsAgo === undefined ? "not used yet" : `used ${Math.round(usedMsAgo / 1000)}s ago`} (${this.usedAt.size} open)`,
		);
	}

	used(client: SessionClient, at = Date.now()): void {
		this.record(client, at);
	}

	forget(client: SessionClient): void {
		if (this.usedAt.delete(client))
			daemonLog(`dashboard closed (${this.usedAt.size} open)`);
	}

	private record(client: SessionClient, at: number): void {
		const previous = this.get();
		// why: delete-then-set so the latest report wins when two share a millisecond
		this.usedAt.delete(client);
		this.usedAt.set(client, at);
		if (!previous || previous === client || this.get() !== client) return;
		// why: dashboards throttle their reports, so the one that lost its place must know to report the moment it is used again
		sendTo(previous, { type: "dashboard-superseded" });
		daemonLog("dashboard in use changed");
	}
}
