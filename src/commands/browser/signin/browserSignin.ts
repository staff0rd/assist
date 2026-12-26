import chalk from "chalk";
import type { BrowserTarget } from "../requestBrowser";
import { requestTab } from "../requestTab";
import { loginFor } from "./loginFor";
import { signinPlace } from "./signinPlace";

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

/** Fills the tab's sign-in form from its login's 1Password item, or else the matching one. Values travel only in the relay request body. */
export async function browserSignin(options: SigninOptions): Promise<void> {
	let host: string;
	let login: Awaited<ReturnType<typeof loginFor>>;
	try {
		const place = await signinPlace(options);
		host = place.host;
		login = await loginFor(place, options.item);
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
