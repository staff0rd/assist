import chalk from "chalk";

export function printManualChecks(checks: string[] | undefined): void {
	if (!checks?.length) return;
	console.log(`      ${chalk.dim("Manual checks:")}`);
	for (const check of checks) {
		console.log(`        ${chalk.dim(`- ${check}`)}`);
	}
}
