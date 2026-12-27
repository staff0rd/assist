import { readFileSync } from "node:fs";
import chalk from "chalk";
import { formatRunAllowance } from "./formatRunAllowance";
import { formatRunOutcome } from "./formatRunOutcome";
import { requestTab } from "./requestTab";

export async function browserRun(options: {
	file: string;
	url?: string;
	doing: string;
	server: string;
	browser?: string;
}): Promise<void> {
	let code: string;
	try {
		code = readFileSync(options.file, "utf8");
	} catch (error) {
		console.error(
			chalk.red(
				`Error: cannot read ${options.file}: ${(error as Error).message}`,
			),
		);
		process.exit(1);
	}
	console.log(
		"waiting for the browser; the script may need the user's approval…",
	);
	const result = await requestTab(options, {
		op: "run",
		url: options.url,
		doing: options.doing,
		code,
	});
	if ("allowance" in result && result.allowance)
		console.log(formatRunAllowance(result.allowance));
	const { ok, message } = formatRunOutcome(result);
	if (ok) {
		console.log(message);
		return;
	}
	console.error(chalk.red(message));
	process.exit(1);
}
