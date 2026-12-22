import { activeBrowserPrompt } from "../../displayStatus";
import { newestOpenPreview } from "../../newestOpenPreview";
import type { SessionInfo } from "../../types";

export function askedText(session: SessionInfo): string {
	const preview = activeBrowserPrompt(session)
		? undefined
		: newestOpenPreview(session);
	return preview?.title ?? session.lastAssistantMessage ?? "";
}
