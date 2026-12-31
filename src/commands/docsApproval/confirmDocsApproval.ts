import { unlinkSync } from "node:fs";
import chalk from "chalk";
import { sweepRestrictedDir } from "../codeComment/sweepRestrictedDir";
import { formatDocsPages } from "./formatDocsPages";
import { getDocsApprovalPinPath } from "./getDocsApprovalPinPath";
import { readDocsApprovalPin } from "./readDocsApprovalPin";
import { recordDocsApproval } from "./recordDocsApproval";

export function confirmDocsApproval(pin: string): void {
	sweepRestrictedDir();
	const docsApproval = readDocsApprovalPin(pin);
	if (!docsApproval) {
		console.error(
			chalk.red(
				`No pending docs approval for pin: ${pin}. Nothing was approved; pins expire after 30 minutes, and re-running \`assist ask-docs\` sends a new one.`,
			),
		);
		process.exitCode = 1;
		return;
	}
	recordDocsApproval(docsApproval, "user by pin");
	unlinkSync(getDocsApprovalPinPath(pin));
	console.log(formatDocsPages(docsApproval.pages, "Pages approved"));
}
