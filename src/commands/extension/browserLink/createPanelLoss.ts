import type { browserApi } from "./browserApi";
import { watchTabClose } from "./watchTabClose";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const REPLY_IN_FLIGHT_MS = 1_000;

/** Notices that the page showing a panel is gone, which Firefox does not always report to the sender. */
export function createPanelLoss(api: Api, tabId: number) {
	let lose = (): void => undefined;
	const lost = new Promise<undefined>((resolve) => {
		lose = () => resolve(undefined);
	});
	let timer: ReturnType<typeof setTimeout> | undefined;
	const unwatch = watchTabClose(api, tabId, lose);
	return {
		lost,
		/** The page took no answer: either its own reply is on the way, or it has gone. */
		suspect(): void {
			timer ??= setTimeout(lose, REPLY_IN_FLIGHT_MS);
		},
		stop(): void {
			clearTimeout(timer);
			unwatch();
		},
	};
}
