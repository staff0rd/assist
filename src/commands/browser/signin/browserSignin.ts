import chalk from "chalk";
import type { BrowserTarget } from "../requestBrowser";
import { requestTab } from "../requestTab";
import { frameHost } from "./frameHost";
import { loginFor } from "./loginFor";
import { tabHost } from "./tabHost";

type SigninOptions = BrowserTarget & {
	item?: string;
	url?: string;
	frame?: string;
	usernameRef?: string;
	passwordRef?: string;
	codeRef?: string;
	doing: string;
};

function defined(
	values: Record<string, string | undefined>,
): Record<string, string> {
	return Object.fromEntries(
		Object.entries(values).filter(([, value]) => value !== undefined),
	) as Record<string, string>;
}

function fail(message: string): never {
	console.error(chalk.red(`Error: ${message}`));
	process.exit(1);
}

/** Fills the tab's sign-in form from the matching 1Password Login item. Values travel only in the relay request body. */
export async function browserSignin(options: SigninOptions): Promise<void> {
	let host: string;
	let login: Awaited<ReturnType<typeof loginFor>>;
	try {
		host = options.frame
			? await frameHost(options, options.frame)
			: await tabHost(options);
		login = await loginFor(host, options.item);
	} catch (error) {
		fail((error as Error).message);
	}
	const { filled } = await requestTab(options, {
		op: "signin",
		url: options.url,
		doing: options.doing,
		host,
		...defined({
			frame: options.frame,
			usernameRef: options.usernameRef,
			passwordRef: options.passwordRef,
			codeRef: options.codeRef,
			username: login.username,
			password: login.password,
			code: login.code,
		}),
	});
	const where = options.frame ? ` in ${options.frame} (${host})` : "";
	console.log(
		`filled ${filled.map((name) => (name === "code" ? "one-time code" : name)).join(" and ")}${where} from 1Password item "${login.title}" (vault ${login.vault})`,
	);
}
