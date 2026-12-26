import chalk from "chalk";
import { detectPlatform } from "../../../lib/detectPlatform";
import { loadConfig } from "../../../shared/loadConfig";
import type { BrowserTarget } from "../requestBrowser";
import { requestTab } from "../requestTab";
import { createOpRunner, type OpRunner } from "./createOpRunner";
import { listLoginItems } from "./listLoginItems";
import { pickLoginItem } from "./pickLoginItem";
import { readLogin } from "./readLogin";
import { tabHost } from "./tabHost";

type SigninOptions = BrowserTarget & {
	item?: string;
	url?: string;
	doing: string;
};

function fail(message: string): never {
	console.error(chalk.red(`Error: ${message}`));
	process.exit(1);
}

async function loginFor(op: OpRunner, host: string, item?: string) {
	const id = item ?? pickLoginItem(await listLoginItems(op), host).id;
	return readLogin(op, id);
}

/** Fills the tab's sign-in form from the matching 1Password Login item. Values travel only in the relay request body. */
export async function browserSignin(options: SigninOptions): Promise<void> {
	let host: string;
	let login: Awaited<ReturnType<typeof readLogin>>;
	try {
		host = await tabHost(options);
		login = await loginFor(
			createOpRunner({
				platform: detectPlatform(),
				configured: loadConfig().browser.opPath,
			}),
			host,
			options.item,
		);
	} catch (error) {
		fail((error as Error).message);
	}
	const { filled } = await requestTab(options, {
		op: "signin",
		url: options.url,
		doing: options.doing,
		host,
		...(login.username !== undefined && { username: login.username }),
		...(login.password !== undefined && { password: login.password }),
	});
	console.log(
		`filled ${filled.join(" and ")} from 1Password item "${login.title}" (vault ${login.vault})`,
	);
}
