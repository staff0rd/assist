import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import { BROWSER_KEEPALIVE_TYPE } from "./types";

const KEEP_EVENT_PAGE_AWAKE_MS = 15_000;

/** Returns a function that lets it sleep again. */
export function keepEventPageAwake(): () => void {
	const interval = setInterval(() => {
		extensionRuntime()
			?.sendMessage({ type: BROWSER_KEEPALIVE_TYPE })
			.catch(() => undefined);
	}, KEEP_EVENT_PAGE_AWAKE_MS);
	return () => clearInterval(interval);
}
