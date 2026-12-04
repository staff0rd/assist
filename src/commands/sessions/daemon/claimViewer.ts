import { daemonLog } from "./daemonLog";
import type { Session } from "./types";

export type ViewerClaim = {
	viewerId?: string;
	viewerNode?: string;
	viewerApp?: boolean;
	claim?: boolean;
	onClaim?: () => void;
};

export function claimViewer(
	session: Session,
	{ viewerId, viewerNode, viewerApp, onClaim }: ViewerClaim,
	via: string,
): void {
	if (!viewerId || session.activeViewer === viewerId) return;
	session.activeViewer = viewerId;
	session.activeViewerNode = viewerNode;
	session.activeViewerApp = viewerApp || undefined;
	daemonLog(
		`session ${session.id} active viewer ${viewerId} on ${viewerNode ?? "unknown node"}${viewerApp ? " in the iOS app" : ""} (${via})`,
	);
	onClaim?.();
}
