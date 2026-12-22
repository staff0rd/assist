import { askFirefox } from "./askFirefox";
import type { browserApi } from "./browserApi";
import { raisedReplies } from "./raisedReplies";
import { sendLinkMessage } from "./sendLinkMessage";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const RAISE_TIMEOUT_MS = 5_000;

export async function raiseMarked(
	api: Api,
	ws: WebSocket,
	{ id, marker, windowId }: { id: string; marker: string; windowId: number },
): Promise<boolean> {
	const update = api.windows?.update;
	if (!update) return false;
	try {
		// why: several profiles can show the same title, so mark this window for the web server to find
		await askFirefox(update(windowId, { titlePreface: marker }));
		const raised = raisedReplies.wait(id, RAISE_TIMEOUT_MS);
		sendLinkMessage(ws, { type: "raise", id, windowId });
		return await raised;
	} catch {
		return false;
	} finally {
		void update(windowId, { titlePreface: "" }).catch(() => undefined);
	}
}
