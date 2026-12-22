import type { browserApi } from "./browserApi";
import { raisedReplies } from "./raisedReplies";
import { sendLinkMessage } from "./sendLinkMessage";
import type { BrowserRelayRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export type RaiseWindow = (target: {
	windowId?: number;
	switched: boolean;
}) => Promise<void>;

const RAISE_TIMEOUT_MS = 5_000;

async function isWindows(api: Api): Promise<boolean> {
	const platform = await api.runtime.getPlatformInfo?.();
	return platform?.os === "win";
}

export function windowRaiser(
	api: Api | undefined,
	ws: WebSocket,
	{ id, raise: offer }: Pick<BrowserRelayRequest, "id" | "raise">,
): RaiseWindow {
	return async ({ windowId, switched }) => {
		const update = api?.windows?.update;
		if (!api || !offer || !update || windowId === undefined) return;
		if (!switched && windowId === offer.shownWindowId) return;
		try {
			if (!(await isWindows(api))) return;
			// why: several profiles can show the same title, so mark this window for the web server to find
			await update(windowId, { titlePreface: offer.marker });
			const raised = raisedReplies.wait(id, RAISE_TIMEOUT_MS);
			sendLinkMessage(ws, { type: "raise", id, windowId });
			await raised;
		} catch {
			return;
		} finally {
			await update(windowId, { titlePreface: "" }).catch(() => undefined);
		}
	};
}
