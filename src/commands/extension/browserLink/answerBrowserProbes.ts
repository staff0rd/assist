import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import {
	BROWSER_BADGE_TYPE,
	BROWSER_LOCATE_TYPE,
	BROWSER_PROBE_TYPE,
	type BadgeAction,
	type BrowserRequest,
} from "./types";
import { answerBadge } from "./answerBadge";
import { answerProbe } from "./answerProbe";
import { isMainFrame } from "./isMainFrame";
import { pageRefLabel } from "./pageRefLabel";
import { showScanBadge } from "./scanBadge/showScanBadge";

export function answerBrowserProbes(): void {
	extensionRuntime()?.onMessage.addListener((message) => {
		const locate = message as { type?: unknown; label?: string } | undefined;
		if (locate?.type === BROWSER_LOCATE_TYPE)
			return pageRefLabel && locate.label === pageRefLabel
				? Promise.resolve(
						extensionRuntime()?.getFrameId?.(document.defaultView),
					)
				: undefined;
		const badge = message as
			| { type?: unknown; action?: BadgeAction; doing?: string }
			| undefined;
		if (badge?.type === BROWSER_BADGE_TYPE && badge.action)
			return isMainFrame() ? answerBadge(badge.action, badge.doing) : undefined;
		const probe = message as ({ type?: unknown } & BrowserRequest) | undefined;
		if (probe?.type !== BROWSER_PROBE_TYPE) return undefined;
		if (probe.op === "status" || !isMainFrame()) return answerProbe(probe);
		const release = showScanBadge(probe.doing);
		return answerProbe(probe).finally(release);
	});
}
