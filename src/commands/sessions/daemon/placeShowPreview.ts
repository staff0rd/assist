import { defaultShowTitle } from "../shared/defaultShowTitle";
import type { PrPreview } from "../shared/SessionInfoBase";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

export function placeShowPreview(session: Session, show: PrPreview): void {
	const open = session.openPreviewEntries ?? [];
	const replaced =
		show.title === defaultShowTitle
			? undefined
			: open.find(
					(e) => e.preview.kind === "show" && e.preview.title === show.title,
				);
	if (replaced) {
		const supersedes = replaced.preview.requestId;
		session.openPreviewEntries = open.map((e) =>
			e === replaced ? { ...e, preview: { ...show, supersedes } } : e,
		);
		daemonLog(
			`pr-preview show replaced in place: id=${session.id} requestId=${show.requestId} supersedes=${supersedes}`,
		);
		return;
	}
	session.openPreviewEntries = [{ preview: show }, ...open];
	if (open.length > 0)
		daemonLog(
			`pr-preview show opened alongside: id=${session.id} requestId=${show.requestId} open=${open.length}`,
		);
}
