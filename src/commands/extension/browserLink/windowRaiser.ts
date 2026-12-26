import type { browserApi } from "./browserApi";
import { focusReturnReady } from "./focusReturnReady";
import { platformOs } from "./platformOs";
import { raiseMarked } from "./raiseMarked";
import { raiseOnMac } from "./raiseOnMac";
import type { RequestHooks } from "./RequestHooks";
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
): Pick<RequestHooks, "raiseWindow" | "beforeOpening"> {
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
	const inTurn = (work: () => Promise<void>) => {
		last = last.then(work);
		return last;
	};
	return {
		raiseWindow: (target) => inTurn(() => raise(target)),
		beforeOpening: () =>
			inTurn(async () => {
				if (!api || !offer) return;
				const os = await platformOs(api).catch(() => undefined);
				if (os === "mac") await focusReturnReady(ws, { type: "opening", id });
			}),
	};
}
