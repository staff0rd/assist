import chalk from "chalk";
import { issueUnlockPin } from "../notify/issueUnlockPin";
import { pinDeliveryTarget } from "../notify/pinDeliveryTarget";
import type { DocsApproval } from "./docsApprovalSchema";
import { getDocsApprovalPinPath } from "./getDocsApprovalPinPath";

export async function requestDocsApprovalPin(
	title: string,
	docsApproval: DocsApproval,
): Promise<boolean> {
	const count = docsApproval.pages.length;
	const delivery = await issueUnlockPin({
		area: "ask-docs",
		label: `${title} (${count} ${count === 1 ? "page" : "pages"})`,
		pinPath: getDocsApprovalPinPath,
		state: { docsApproval },
	});
	if (!delivery.delivered) return false;

	console.log(
		`\nNot approved yet. A confirmation pin was sent to ${pinDeliveryTarget(delivery)}.\nTo approve these pages as they are now, the user runs in this session, within 30 minutes:\n${chalk.cyan("  assist ask-docs confirm <PIN>")}\nWait for the user to confirm before committing them.`,
	);
	return true;
}
