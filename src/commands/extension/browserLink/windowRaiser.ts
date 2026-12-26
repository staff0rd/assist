import type { browserApi } from "./browserApi";
import { platformOs } from "./platformOs";
import { raiseMarked } from "./raiseMarked";
import { raiseOnMac } from "./raiseOnMac";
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
		const os = await platformOs(api).catch(() => undefined);
		if (os === "win")
			await raiseMarked(api, ws, {
				id,
				marker: offer.marker,
				windowId,
				opened,
			});
		if (os === "mac") await raiseOnMac(api, ws, { id, windowId, opened });
	};
	// why: replies carry only the request id, so one request raises its prompt and its tab in turn
	return (target) => {
		last = last.then(() => raise(target));
		return last;
	};
}
