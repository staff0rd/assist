import { randomUUID } from "node:crypto";
import type { PrPreview } from "../../commands/sessions/shared/SessionInfoBase";
import type { CaptureHome } from "./createCaptureHome";
import { holdDaemonMessage } from "./holdDaemonMessage";
import { sessionIdFor } from "./sessionIdFor";

export type CapturePreview = Omit<PrPreview, "requestId">;

export async function holdPreviewOpen(
	capture: CaptureHome,
	session: string,
	preview: CapturePreview,
): Promise<void> {
	await holdDaemonMessage(capture, {
		type: "pr-preview",
		sessionId: sessionIdFor(capture, session),
		requestId: randomUUID(),
		previewKey: `${preview.kind}:${preview.title}`,
		...preview,
	});
}
