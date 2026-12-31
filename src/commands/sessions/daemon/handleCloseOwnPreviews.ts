import { toOpenPreviewSummary } from "../shared/openPreviewLine";
import { sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import type { Handler } from "./routed";

export const handleCloseOwnPreviews: Handler = (client, m, d) => {
	const id = String(d.sessionId);
	const previewId = typeof d.previewId === "string" ? d.previewId : undefined;
	const target = previewId ?? (d.all === true ? "all" : undefined);
	const reply = (fields: Record<string, unknown>) =>
		sendTo(client, { type: "close-own-previews-result", ...fields });
	const session = m.session(id);
	if (!session || target === undefined) {
		const error = session
			? "Name a preview id or pass --all"
			: `No live session ${id}`;
		daemonLog(`close-own-previews declined: id=${id} ${error}`);
		return reply({ error });
	}
	const closed = m.prPreview.closeOwn(id, previewId);
	const open = (session.openPreviewEntries ?? []).map((e) => e.preview);
	daemonLog(
		`close-own-previews: id=${id} target=${target} closed=${closed.length} open=${open.length}`,
	);
	reply({
		closed: closed.map(toOpenPreviewSummary),
		open: open.map(toOpenPreviewSummary),
	});
};
