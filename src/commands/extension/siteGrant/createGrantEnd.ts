import type { browserApi } from "../browserLink/browserApi";
import { watchTabClose } from "../browserLink/watchTabClose";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export type GrantEnd = "closed" | "timeout" | "tab-closed";

/** What ends one request's wait on a grant window without an answer. */
export function createGrantEnd(
	api: Api,
	tabId: number,
	timeoutMs: number | undefined,
) {
	let end = (_how: GrantEnd): void => undefined;
	const ended = new Promise<GrantEnd>((resolve) => {
		end = resolve;
	});
	const timer =
		timeoutMs === undefined
			? undefined
			: setTimeout(() => end("timeout"), timeoutMs);
	const unwatch = watchTabClose(api, tabId, () => end("tab-closed"));
	return {
		ended,
		close: (): void => end("closed"),
		stop(): void {
			clearTimeout(timer);
			unwatch();
		},
	};
}
