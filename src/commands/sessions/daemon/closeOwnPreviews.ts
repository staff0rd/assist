import type { PrPreview } from "../shared/SessionInfoBase";
import { closeSessionPreviews } from "./closeSessionPreviews";
import { newestWaitingCommand } from "./newestWaitingCommand";
import type { Session } from "./types";

/** Closes previews at the agent's own request, by id or by the reference it was given for one, so the commands waiting on them have nothing to tell it. Returns those closed. */
export function closeOwnPreviews(
	session: Session,
	previewId?: string,
): PrPreview[] {
	const closing = (session.openPreviewEntries ?? []).filter(
		({ preview, ref }) =>
			previewId === undefined ||
			preview.requestId === previewId ||
			ref === previewId,
	);
	for (const { previewKey, preview } of closing) {
		if (preview.kind === "show") continue;
		const waiting = newestWaitingCommand(session, previewKey);
		if (waiting) waiting.closedByAgent = true;
	}
	const previews = closing.map((e) => e.preview);
	closeSessionPreviews(session, "closed by the agent", (p) =>
		previews.includes(p),
	);
	return previews;
}
