import chalk from "chalk";
import { navigateTarget } from "../extension/browserLink/navigateTarget";
import { requestTab } from "./requestTab";

export async function browserNavigate(
	target: string,
	options: { url?: string; doing: string; server: string; browser?: string },
): Promise<void> {
	const to = navigateTarget(target);
	if (!to) {
		console.error(
			chalk.red(
				`Error: ${JSON.stringify(target)} is not back, forward or an http(s) URL`,
			),
		);
		process.exit(1);
	}
	await requestTab(options, {
		op: "navigate",
		url: options.url,
		doing: options.doing,
		to,
	});
}
