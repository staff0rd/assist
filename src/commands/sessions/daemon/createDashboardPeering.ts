import { type SessionClient, sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import type { DashboardPeering } from "./links/DashboardPeering";
import { showInLocalDashboard, type SwitchHost } from "./showInLocalDashboard";

type Receive = (
	m: SwitchHost,
	node: string,
	peer: SessionClient,
	d: Record<string, unknown>,
) => void;

const receivers: Record<string, Receive> = {
	"dashboard-use": (m, node, _peer, d) =>
		m.trackers.dashboards.announcedBy(
			node,
			d.open === true,
			typeof d.usedMsAgo === "number" ? d.usedMsAgo : undefined,
		),
	"switch-dashboard": (m, node, peer, d) => {
		const local = m.links.localNode();
		const sessionId = String(d.sessionId);
		const outcome = showInLocalDashboard(
			m,
			sessionId,
			() =>
				`The dashboard you used last is on ${local}, which does not show session ${sessionId}; see assist sessions nodes on ${local}`,
		);
		if ("error" in outcome)
			daemonLog(
				`switch-dashboard: id=${sessionId} for ${node} refused: ${outcome.error}`,
			);
		sendTo(peer, {
			type: "switch-dashboard-result",
			requestId: d.requestId,
			...outcome,
		});
	},
	"switch-dashboard-result": (m, _node, _peer, d) =>
		m.trackers.switches.settle(
			d.requestId,
			typeof d.error === "string"
				? { error: d.error }
				: { title: String(d.title) },
		),
};

/** Dashboard messages between nodes, the same whichever of the two opened the link. */
export const createDashboardPeering = (m: SwitchHost): DashboardPeering => ({
	localUse: () => m.trackers.dashboards.localUse(),
	receive: (node, peer, d) => {
		const type = String(d.type);
		if (!Object.hasOwn(receivers, type)) return false;
		receivers[type](m, node, peer, d);
		return true;
	},
});
