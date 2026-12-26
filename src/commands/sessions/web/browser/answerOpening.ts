import type { LinkParts } from "./LinkParts";

export async function answerOpening<S extends { send: (data: string) => void }>(
	{ replies, raises }: LinkParts<S>,
	ws: S,
	id: string,
): Promise<void> {
	if (!replies.isPending(ws, id)) return;
	const ok = await raises.opening(id);
	ws.send(JSON.stringify({ type: "raised", id, ok }));
}
