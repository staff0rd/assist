import { newestOpenPreview } from "../../newestOpenPreview";
import type { SessionInfo } from "../../types";

export function askedText(session: SessionInfo): string {
	return (
		newestOpenPreview(session)?.title ?? session.lastAssistantMessage ?? ""
	);
}
