import type { Handler } from "./routed";

export const handleDashboardOpened: Handler = (client, m, d) =>
	m.trackers.dashboards.opened(
		client,
		typeof d.usedMsAgo === "number" ? d.usedMsAgo : undefined,
	);
