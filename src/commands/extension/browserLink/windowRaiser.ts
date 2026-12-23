import type { browserApi } from "./browserApi";
import { isWindows } from "./isWindows";
import { raiseMarked } from "./raiseMarked";
import type { BrowserRelayRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export type RaiseWindow = (target: {
	windowId?: number;
	switched: boolean;
	opened?: boolean;
}) => Promise<void>;

export function windowRaiser(
	api: Api | undefined,
	ws: WebSocket,
	{ id, raise: offer }: Pick<BrowserRelayRequest, "id" | "raise">,
): RaiseWindow {
	let last = Promise.resolve();
	const raise: RaiseWindow = async ({ windowId, switched, opened }) => {
		if (!api || !offer || windowId === undefined) return;
		if (!switched && windowId === offer.shownWindowId) return;
		if (await isWindows(api).catch(() => false))
			await raiseMarked(api, ws, {
				id,
				marker: offer.marker,
				windowId,
				opened,
			});
	};
	// why: replies carry only the request id, so one request raises its prompt and its tab in turn
	return (target) => {
		last = last.then(() => raise(target));
		return last;
	};
}
