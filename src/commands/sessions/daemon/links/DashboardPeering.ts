import type { SessionClient } from "../broadcast";
import type { DashboardUse } from "../LastUsedDashboard";

export type DashboardPeering = {
	localUse: () => DashboardUse;
	/** Handles a linked node's dashboard message; false when it is some other message. */
	receive: (
		node: string,
		peer: SessionClient,
		d: Record<string, unknown>,
	) => boolean;
};
