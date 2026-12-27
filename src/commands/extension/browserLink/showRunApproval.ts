import { keepEventPageAwake } from "./keepEventPageAwake";
import { startCountdown } from "./startCountdown";
import type { RunDecision } from "./types";
import { openRunApprovals } from "./openRunApprovals";
import { buildRunApprovalPanel } from "./buildRunApprovalPanel";

/** Without `timeoutMs` the panel stays, with no countdown, until it is answered. */
export function showRunApproval(
	code: string,
	timeoutMs: number | undefined,
	approval?: string,
): Promise<RunDecision> {
	const panel = buildRunApprovalPanel(code, location.host);
	// why: a page whose body is its own stacking context would trap the panel under the shade
	document.documentElement.append(panel.host);
	const stopKeepingAwake = keepEventPageAwake();
	return new Promise((resolve) => {
		const stopCountdown = startCountdown(panel.countdown, timeoutMs, () =>
			finish("timeout"),
		);
		function finish(decision: RunDecision): void {
			stopCountdown();
			if (approval) openRunApprovals.delete(approval);
			stopKeepingAwake();
			panel.host.remove();
			resolve(decision);
		}
		function decideOnUserClick(
			button: HTMLButtonElement,
			decision: RunDecision,
		): void {
			button.addEventListener("click", (event) => {
				if (event.isTrusted) finish(decision);
			});
		}
		if (approval) openRunApprovals.set(approval, finish);
		decideOnUserClick(panel.run, "run");
		decideOnUserClick(panel.allow, "allow");
		decideOnUserClick(panel.dismiss, "declined");
	});
}
