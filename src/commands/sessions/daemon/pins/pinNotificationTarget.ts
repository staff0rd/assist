import type { PinRule } from "../../../notify/PinDelivery";
import type { SessionClient } from "../broadcast";
import type { DashboardOwner } from "../DashboardUseTimes";

type PinNotificationTarget =
	| { kind: "local"; rule: PinRule; reason: string }
	| { kind: "peer"; rule: PinRule; node: string; peer: SessionClient };

type PinCandidates = {
	viewerNode: string | undefined;
	lastDashboard: DashboardOwner | undefined;
	localNode: string;
	clientFor: (node: string) => SessionClient | undefined;
};

export function pinNotificationTarget({
	viewerNode,
	lastDashboard,
	localNode,
	clientFor,
}: PinCandidates): PinNotificationTarget {
	const onNode = (
		node: string,
		rule: PinRule,
		what: string,
	): PinNotificationTarget => {
		if (node === localNode)
			return { kind: "local", rule, reason: `${what} this node` };
		const peer = clientFor(node);
		if (peer) return { kind: "peer", rule, node, peer };
		return {
			kind: "local",
			rule: "local",
			reason: `${what} ${node}, which is not connected`,
		};
	};
	if (viewerNode)
		return onNode(viewerNode, "active-viewer", "is controlled from");
	if (!lastDashboard)
		return {
			kind: "local",
			rule: "local",
			reason: "has no active viewer and no dashboard is open",
		};
	return onNode(
		typeof lastDashboard === "string" ? lastDashboard : localNode,
		"last-used-dashboard",
		"has no active viewer and the last-used dashboard is on",
	);
}
