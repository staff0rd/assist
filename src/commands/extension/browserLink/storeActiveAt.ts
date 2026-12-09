import { extensionStorage } from "../sendToAssist/extensionStorage";
import { BROWSER_LINK_ACTIVE_AT_KEY } from "./types";

export function storeActiveAt(at: number): void {
	void extensionStorage()
		?.set({ [BROWSER_LINK_ACTIVE_AT_KEY]: at })
		.catch(() => undefined);
}
