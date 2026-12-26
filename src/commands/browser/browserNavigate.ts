import chalk from "chalk";
import { navigateTarget } from "../extension/browserLink/navigateTarget";
import { tabHasLogin } from "./login/tabHasLogin";
import { requireLoginChoice } from "./login/requireLoginChoice";
import { requestTab } from "./requestTab";

function fail(message: string): never {
	console.error(chalk.red(`Error: ${message}`));
	process.exit(1);
}

export async function browserNavigate(
	target: string,
	options: { url?: string; doing: string; server: string; browser?: string },
): Promise<void> {
	const to = navigateTarget(target);
	if (!to)
		fail(`${JSON.stringify(target)} is not back, forward or an http(s) URL`);
	try {
		if (to !== "back" && to !== "forward")
			await requireLoginChoice(options, to, () => tabHasLogin(options));
	} catch (error) {
		fail((error as Error).message);
	}
	await requestTab(options, {
		op: "navigate",
		url: options.url,
		doing: options.doing,
		to,
	});
}
