import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { loadLinkTargets } from "../show/loadLinkTargets";
import type { BacklogItemDetail } from "../types";
import { requestDir } from "./applyCwdFromReq";
import { itemConversations } from "./itemConversations";
import { withReviewPhase } from "./withReviewPhase";
import { findItemOr404 } from "./shared";

export async function getItemById(
	req: IncomingMessage,
	res: ServerResponse,
	id: number,
): Promise<void> {
	const result = await findItemOr404(res, id, requestDir(req));
	if (!result) return;
	const item: BacklogItemDetail = withReviewPhase(result.item);
	const [conversations, docsRefreshFor] = await Promise.all([
		itemConversations(item),
		loadLinkTargets(
			result.orm,
			(item.links ?? [])
				.filter((l) => l.type === "docs-refresh")
				.map((l) => l.targetId),
		),
	]);
	if (conversations.length > 0) item.conversations = conversations;
	if (docsRefreshFor.length > 0) item.docsRefreshFor = docsRefreshFor;
	respondJson(res, 200, item);
}
