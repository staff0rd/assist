import { daemonLog } from "./daemonLog";

function count(value: unknown): number {
	return Array.isArray(value) ? value.length : 0;
}

function startNode(value: unknown): string {
	const node = (value as { node?: unknown } | undefined)?.node;
	return typeof node === "string" ? node : "-";
}

export function logPrDecision(
	id: string,
	requestId: string,
	d: Record<string, unknown>,
): void {
	daemonLog(
		`pr-decision received: id=${id} requestId=${requestId} decision=${d.decision} reasonChars=${typeof d.reason === "string" ? d.reason.length : 0} comments=${count(d.comments)} screenshots=${count(d.screenshots)} checklist=${count(d.checklist)} reviewEvent=${d.reviewEvent} reviewComments=${count(d.reviewComments)} reviewAfter=${d.reviewAfter === true} announceAfter=${d.announceAfter === true} draft=${d.draft} autoMerge=${d.autoMerge === true} alsoToChannel=${d.alsoToChannel} autostart=${d.autostart === true} startOn=${startNode(d.startOn)} startYolo=${typeof d.startYolo === "boolean" ? d.startYolo : "-"} newSession=${d.newSession ? JSON.stringify(d.newSession) : "-"} dismissed=${d.dismissed === true} restart=${d.restart === true} answers=${d.answers && typeof d.answers === "object" ? Object.keys(d.answers).length : 0}`,
	);
}
