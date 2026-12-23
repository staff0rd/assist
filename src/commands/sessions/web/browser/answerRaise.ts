import type { LinkParts } from "./LinkParts";

export async function answerRaise<S extends { send: (data: string) => void }>(
	{ state, replies, raises }: LinkParts<S>,
	ws: S,
	{ id, windowId, opened }: { id: string; windowId: number; opened?: boolean },
): Promise<void> {
	const browserId = state.browserId(ws);
	if (browserId === undefined || !replies.isPending(ws, id)) return;
	const openedFor = opened ? (replies.ownerOf(id) ?? {}) : undefined;
	const ok = await raises.raise(browserId, id, windowId, openedFor);
	ws.send(JSON.stringify({ type: "raised", id, ok }));
}
