import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import {
	BROWSER_LOCATE_TYPE,
	BROWSER_PROBE_TYPE,
	type BrowserRequest,
} from "./types";
import { answerBadgeMessage } from "./answerBadgeMessage";
import { answerMouseMessage } from "./answerMouseMessage";
import { answerProbe } from "./answerProbe";
import { isActionRequest } from "./isActionRequest";
import { isMainFrame } from "./isMainFrame";
import { pageRefLabel } from "./pageRefLabel";
import { showScanBadge } from "./scanBadge/showScanBadge";
import { uploadedFileName } from "./uploadedFileName";

export function answerBrowserProbes(): void {
	extensionRuntime()?.onMessage.addListener((message) => {
		const locate = message as { type?: unknown; label?: string } | undefined;
		if (locate?.type === BROWSER_LOCATE_TYPE)
			return pageRefLabel && locate.label === pageRefLabel
				? Promise.resolve(
						extensionRuntime()?.getFrameId?.(document.defaultView),
					)
				: undefined;
		const drawn = answerBadgeMessage(message) ?? answerMouseMessage(message);
		if (drawn) return drawn;
		const probe = message as ({ type?: unknown } & BrowserRequest) | undefined;
		if (probe?.type !== BROWSER_PROBE_TYPE) return undefined;
		if (probe.op === "status" || !isMainFrame()) return answerProbe(probe);
		const release = showScanBadge({
			doing: probe.doing,
			fileName: uploadedFileName(probe),
			acting: isActionRequest(probe),
		});
		return answerProbe(probe).finally(release);
	});
}
