import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import { BROWSER_PROBE_TYPE, type BrowserRequest } from "./types";
import { answerProbe } from "./answerProbe";
import { showScanBadge } from "./scanBadge/showScanBadge";

export function answerBrowserProbes(): void {
	extensionRuntime()?.onMessage.addListener((message) => {
		const probe = message as ({ type?: unknown } & BrowserRequest) | undefined;
		if (probe?.type !== BROWSER_PROBE_TYPE) return undefined;
		if (probe.op === "status") return answerProbe(probe);
		const release = showScanBadge();
		return answerProbe(probe).finally(release);
	});
}
