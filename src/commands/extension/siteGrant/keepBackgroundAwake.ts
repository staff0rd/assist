import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import { SITE_GRANT_KEEPALIVE_MS, SITE_GRANT_KEEPALIVE_TYPE } from "./types";

export function keepBackgroundAwake(): void {
	setInterval(() => {
		void extensionRuntime()
			?.sendMessage({ type: SITE_GRANT_KEEPALIVE_TYPE })
			.catch(() => undefined);
	}, SITE_GRANT_KEEPALIVE_MS);
}
