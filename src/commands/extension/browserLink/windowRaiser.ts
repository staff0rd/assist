import type { browserApi } from "./browserApi";
import { raisedReplies } from "./raisedReplies";
import { sendLinkMessage } from "./sendLinkMessage";
import type { BrowserRelayRequest } from "./types";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export type RaiseWindow = (target: {
	windowId?: number;
	switched: boolean;
}) => Promise<void>;

const RAISE_TIMEOUT_MS = 5_000;
const FIREFOX_TIMEOUT_MS = 1_000;

async function isWindows(api: Api): Promise<boolean> {
	const platform = api.runtime.getPlatformInfo?.();
	if (!platform) return false;
	return (await withinMs(platform, FIREFOX_TIMEOUT_MS)).os === "win";
}

export function windowRaiser(
	api: Api | undefined,
	ws: WebSocket,
	{ id, raise: offer }: Pick<BrowserRelayRequest, "id" | "raise">,
): RaiseWindow {
	let last = Promise.resolve();
	const raise: RaiseWindow = async ({ windowId, switched }) => {
		const update = api?.windows?.update;
		if (!api || !offer || !update || windowId === undefined) return;
		if (!switched && windowId === offer.shownWindowId) return;
		try {
			if (!(await isWindows(api))) return;
			// why: several profiles can show the same title, so mark this window for the web server to find
			await withinMs(
				update(windowId, { titlePreface: offer.marker }),
				FIREFOX_TIMEOUT_MS,
			);
			const raised = raisedReplies.wait(id, RAISE_TIMEOUT_MS);
			sendLinkMessage(ws, { type: "raise", id, windowId });
			await raised;
		} catch {
			return;
		} finally {
			void update(windowId, { titlePreface: "" }).catch(() => undefined);
		}
	};
	// why: replies carry only the request id, so one request raises its prompt and its tab in turn
	return (target) => {
		last = last.then(() => raise(target));
		return last;
	};
}
