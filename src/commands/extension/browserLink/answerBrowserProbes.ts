import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import { BROWSER_PROBE_TYPE, type BrowserRequest } from "./types";
import { answerProbe } from "./answerProbe";

export function answerBrowserProbes(): void {
	extensionRuntime()?.onMessage.addListener((message) => {
		const probe = message as ({ type?: unknown } & BrowserRequest) | undefined;
		if (probe?.type !== BROWSER_PROBE_TYPE) return undefined;
		return answerProbe(probe);
	});
}
