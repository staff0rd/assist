import { randomUUID } from "node:crypto";
import { promptConfirm } from "../../../shared/promptConfirm";
import { awaitPreviewApproval } from "../../sessions/shared/awaitPreviewApproval";
import { printApprovedComments } from "../../sessions/shared/printApprovedComments";
import type { SharedRuleChange } from "./SharedRuleChange";
import { sharedRulePreview } from "./sharedRulePreview";

async function confirmInTerminal(
	title: string,
	body: string,
): Promise<boolean> {
	if (!process.stdin.isTTY)
		throw new Error(
			"A shared rule needs the user's approval, so nothing was written. Run this from an assist web session or an interactive terminal",
		);
	console.log(`${title}\n\n${body}\n`);
	return promptConfirm("Save this to user (db)?", false);
}

export async function reviewSharedRuleChange(
	change: SharedRuleChange,
): Promise<boolean> {
	const { title, summary, body, previousBody } = sharedRulePreview(change);
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId)
		return confirmInTerminal(title, summary);

	const decision = await awaitPreviewApproval(
		"Shared rule change",
		{
			sessionId,
			requestId: randomUUID(),
			title,
			body,
			previousBody,
			prNumber: null,
			kind: "rule",
		},
		{
			rejectionAdvice:
				"Nothing was written. Address the reason and every comment above, then re-run the same `assist rules shared` command with the revision.",
		},
	);
	printApprovedComments(decision);
	return true;
}
