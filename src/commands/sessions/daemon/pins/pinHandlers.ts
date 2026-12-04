import type { Handler } from "../routed";
import { handleNotifyPin } from "./handleNotifyPin";
import { pinCardHandlers } from "./pinCardHandlers";

export const pinHandlers: Record<string, Handler> = {
	"notify-pin": handleNotifyPin,
	"notify-pin-result": (_client, m, d) =>
		m.links.pins.settleDelivery(d.requestId, {
			delivered: d.delivered === true,
			app: d.app === true,
		}),
	...pinCardHandlers,
};
