import type { PrPreview } from "../shared/SessionInfoBase";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { highLevelReviewHead } from "./highLevelReviewHead";
import { supersedePendingPreview } from "./supersedePendingPreview";
import type { OpenPreview } from "./types";

const optionalString = (value: unknown) =>
	typeof value === "string" ? value : undefined;

export function holdBlockingPreview(
	session: Session,
	client: SessionClient,
	preview: PrPreview,
	{ taskId, previewKey }: Record<string, unknown>,
): void {
	const key = optionalString(previewKey);
	const open = session.openPreviewEntries ?? [];
	const index = open.findIndex((e) => e.previewKey === key);
	const supersedes =
		index === -1
			? undefined
			: supersedePendingPreview(session, open[index], preview.requestId);
	const entry: OpenPreview = {
		preview: supersedes ? { ...preview, supersedes } : preview,
		previewKey: key,
		taskId: optionalString(taskId),
		waiter: client,
	};
	session.openPreviewEntries =
		index === -1
			? [entry, ...open]
			: open.map((e, i) => (i === index ? entry : e));
	const head = highLevelReviewHead(preview);
	if (head) {
		session.highLevelReviewHead = head;
		daemonLog(`pr-preview high-level head: id=${session.id} head=${head}`);
	}
	if (session.pendingShow) {
		daemonLog(
			`pr-preview show closed: id=${session.id} requestId=${session.pendingShow.requestId} by=${preview.requestId}`,
		);
		session.pendingShow = undefined;
	}
}
