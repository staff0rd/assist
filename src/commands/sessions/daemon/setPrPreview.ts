import { autoDecidePreview } from "./autoDecidePreview";
import { type SessionClient, sendTo } from "./broadcast";
import { buildPrPreview } from "./buildPrPreview";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { previewName } from "../shared/previewName";
import { nameDeferredPreview } from "./nameDeferredPreview";
import { findOpenPreview } from "./findOpenPreview";
import { isPreviewKind } from "./isPreviewKind";
import { keptNewSessionSettings } from "./keptNewSessionSettings";
import { logPrPreviewSet } from "./logPrPreviewSet";
import { openHandoffYoloOff } from "./openHandoffYoloOff";
import { placeShowPreview } from "./placeShowPreview";
import { holdBlockingPreview } from "./holdBlockingPreview";

type Msg = Record<string, unknown>;

export function setPrPreview(
	sessions: Map<string, Session>,
	notify: () => void,
	client: SessionClient,
	d: Msg,
): void {
	const id = d.sessionId as string;
	const session = sessions.get(id);
	if (!session) {
		daemonLog(`pr-preview for unknown session id=${id} (ignoring)`);
		sendTo(client, {
			type: "error",
			message: `No live session ${id} for pr-preview`,
		});
		return;
	}
	const prNumber = typeof d.prNumber === "number" ? d.prNumber : null;
	const kind = isPreviewKind(d.kind) ? d.kind : "pr";
	const preview = keptNewSessionSettings.apply(
		session,
		openHandoffYoloOff(session, buildPrPreview(d, kind, prNumber)),
	);
	if (kind === "show") {
		sendTo(client, { type: "show-ack", requestId: d.requestId });
		placeShowPreview(session, preview);
	} else {
		nameDeferredPreview(session, d.ref, previewName(preview));
		holdBlockingPreview(session, client, preview, d);
	}
	logPrPreviewSet(session, preview, d);
	const held = findOpenPreview(session, preview.requestId)?.preview ?? preview;
	if (autoDecidePreview(sessions, notify, session, held)) return;
	notify();
}
