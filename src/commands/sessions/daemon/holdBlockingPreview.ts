import { previewName } from "../shared/previewName";
import type { PrPreview } from "../shared/SessionInfoBase";
import { type SessionClient, sendTo } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { findReplaceablePreview } from "./findReplaceablePreview";
import { highLevelReviewHead } from "./highLevelReviewHead";
import { insertOpenPreview } from "./insertOpenPreview";
import { supersedePendingPreview } from "./supersedePendingPreview";
import type { OpenPreview } from "./types";

const optionalString = (value: unknown) =>
	typeof value === "string" ? value : undefined;

export function holdBlockingPreview(
	session: Session,
	client: SessionClient,
	preview: PrPreview,
	{ taskId, previewKey, ref }: Record<string, unknown>,
): void {
	const key = optionalString(previewKey);
	const open = session.openPreviewEntries ?? [];
	const replaced = findReplaceablePreview(session, key);
	const supersedes =
		replaced &&
		supersedePendingPreview(
			session,
			replaced,
			preview.requestId,
			optionalString(taskId),
		);
	if (replaced && supersedes)
		sendTo(client, {
			type: "pr-preview-replaced",
			requestId: preview.requestId,
			title: previewName(replaced.preview),
		});
	const entry: OpenPreview = {
		preview: supersedes ? { ...preview, supersedes } : preview,
		previewKey: key,
		ref: optionalString(ref),
		taskId: optionalString(taskId),
		waiter: client,
		restoredRank: replaced?.restoredRank,
	};
	session.openPreviewEntries =
		replaced === undefined
			? insertOpenPreview(session, entry)
			: open.map((e) => (e === replaced ? entry : e));
	const head = highLevelReviewHead(preview);
	if (head) {
		session.highLevelReviewHead = head;
		daemonLog(`pr-preview high-level head: id=${session.id} head=${head}`);
	}
}
