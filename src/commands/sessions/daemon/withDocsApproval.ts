import { recordDocsApproval } from "../../docsApproval/recordDocsApproval";
import type { PrPreview } from "../shared/SessionInfoBase";
import { daemonLog } from "./daemonLog";

type Msg = Record<string, unknown>;

function approver(d: Msg): string {
	if (d.autopilot === true) return "autopilot";
	return d.yolo === true ? "yolo" : "user";
}

export function withDocsApproval(
	{ docsApproval, requestId }: PrPreview,
	d: Msg,
): Msg {
	if (!docsApproval || d.decision !== "approve" || d.dismissed === true)
		return d;
	const { repo, pages } = docsApproval;
	try {
		recordDocsApproval(docsApproval, approver(d));
		daemonLog(
			`docs approval recorded: requestId=${requestId} by=${approver(d)} repo=${repo} pages=${pages.map((p) => p.path).join(",")}`,
		);
		return d;
	} catch (error) {
		const detail = error instanceof Error ? error.message : String(error);
		daemonLog(
			`docs approval not recorded: requestId=${requestId} repo=${repo}: ${detail}`,
		);
		return {
			...d,
			decision: "reject",
			reason: `approved, but assist could not save the approval (${detail})`,
		};
	}
}
