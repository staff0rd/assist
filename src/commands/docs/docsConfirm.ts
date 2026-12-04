import { unlinkSync } from "node:fs";
import chalk from "chalk";
import { sweepRestrictedDir } from "../codeComment/sweepRestrictedDir";
import { announceUnlockConfirmed } from "../notify/announceUnlockConfirmed";
import { approveDocsUnlock } from "./approveDocsUnlock";
import { getDocsUnlockPinPath } from "./getDocsUnlockPinPath";
import { readDocsUnlockPinState } from "./readDocsUnlockPinState";

export async function docsConfirm(pin: string): Promise<void> {
	sweepRestrictedDir();
	const state = readDocsUnlockPinState(pin);
	if (!state) {
		console.error(chalk.red(`No pending docs unlock for pin: ${pin}`));
		process.exitCode = 1;
		return;
	}
	unlinkSync(getDocsUnlockPinPath(pin));

	const approved = await approveDocsUnlock(state);
	if (!approved) return;
	console.log(chalk.green(approved));
	await announceUnlockConfirmed("docs", pin);
}
