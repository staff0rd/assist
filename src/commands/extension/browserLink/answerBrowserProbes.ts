import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import {
	BROWSER_LOCATE_TYPE,
	BROWSER_PROBE_TYPE,
	type ProbeRequest,
} from "./types";
import { answerBadgeMessage } from "./answerBadgeMessage";
import { answerMouseMessage } from "./answerMouseMessage";
import { answerProbe } from "./answerProbe";
import { answerRunApprovalMessage } from "./answerRunApprovalMessage";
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
		const answered =
			answerBadgeMessage(message) ??
			answerMouseMessage(message) ??
			answerRunApprovalMessage(message);
		if (answered) return answered;
		const probe = message as ({ type?: unknown } & ProbeRequest) | undefined;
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
