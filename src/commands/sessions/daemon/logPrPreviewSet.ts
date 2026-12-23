import type { PrPreview } from "../shared/SessionInfoBase";
import { daemonLog } from "./daemonLog";
import { previewTargetLabel } from "./previewTargetLabel";
import type { Session } from "./types";

export function logPrPreviewSet(
	session: Session,
	{ requestId, kind = "pr", prNumber, reviewAfter, screenshots }: PrPreview,
	d: Record<string, unknown>,
): void {
	const target = previewTargetLabel(
		kind,
		d.itemType === "bug" ? "bug" : "story",
		prNumber,
		d.draft === true,
	);
	daemonLog(
		`pr-preview set: id=${session.id} requestId=${requestId} kind=${kind} target=${target} reviewAfter=${reviewAfter} screenshots=${screenshots?.length ?? 0} open=${session.openPreviewEntries?.length ?? 0}`,
	);
}
