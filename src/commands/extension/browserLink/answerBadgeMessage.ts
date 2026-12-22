import { answerBadge } from "./answerBadge";
import { isMainFrame } from "./isMainFrame";
import { BROWSER_BADGE_TYPE, type BadgeAction } from "./types";

export function answerBadgeMessage(
	message: unknown,
): Promise<true> | undefined {
	const badge = message as
		| {
				type?: unknown;
				action?: BadgeAction;
				doing?: string;
				fileName?: string;
		  }
		| undefined;
	if (badge?.type !== BROWSER_BADGE_TYPE || !badge.action) return undefined;
	return isMainFrame()
		? answerBadge(badge.action, badge.doing, badge.fileName)
		: undefined;
}
