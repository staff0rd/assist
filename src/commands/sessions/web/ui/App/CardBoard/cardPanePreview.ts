import { newestOpenPreview } from "../../newestOpenPreview";
import type { SessionInfo } from "../../types";

export function cardPanePreview(session: SessionInfo) {
	return (
		newestOpenPreview(session) ??
		session.pendingPrPreview ??
		session.pendingShow
	);
}
