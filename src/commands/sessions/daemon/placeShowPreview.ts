import type { PrPreview } from "../shared/SessionInfoBase";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

export function placeShowPreview(session: Session, show: PrPreview): void {
	const open = session.openPreviewEntries ?? [];
	session.openPreviewEntries = [{ preview: show }, ...open];
	if (open.length > 0)
		daemonLog(
			`pr-preview show opened alongside: id=${session.id} requestId=${show.requestId} open=${open.length}`,
		);
}
