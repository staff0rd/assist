import { hostMatches } from "../../../../browser/signin/matchLoginItems";
import { readLogin } from "../../../../browser/signin/readLogin";
import type {
	SigninField,
	SigninValues,
} from "../../../../extension/browserLink/types";
import type { OnePasswordSignin } from "../../../shared/onePasswordPaths";
import { heldCodes } from "./heldCodes";
import { onePasswordCli } from "./onePasswordCli";

const UNLOCK_TIMEOUT_MS = 60_000;

const NAMES: Record<SigninField, string> = {
	username: "username",
	password: "password",
	code: "one-time code",
};

/** The chosen login's values for what the page asks for. Throws when the login is not for the site or lacks one. */
export async function onePasswordValues({
	request,
	host,
	login,
	account,
	fields,
	later = [],
}: OnePasswordSignin): Promise<SigninValues> {
	if (fields.every((name) => name === "code")) {
		const code = heldCodes.codeFor(request, login, host);
		if (code) return { code };
	}
	const item = await readLogin(
		onePasswordCli(UNLOCK_TIMEOUT_MS),
		login,
		account,
	);
	if (!item.websites.some((href) => hostMatches(host, href)))
		throw new Error(`"${item.title}" in 1Password is not for ${host}`);
	const missing = fields.filter((name) => !item[name]);
	if (missing.length > 0)
		throw new Error(
			`"${item.title}" in 1Password has no ${missing.map((name) => NAMES[name]).join(" or ")}, so nothing was filled`,
		);
	if (item.otpauth)
		heldCodes.hold(request, { login, host, otpauth: item.otpauth });
	return Object.fromEntries(
		[...fields, ...later].flatMap((name) =>
			item[name] ? [[name, item[name]]] : [],
		),
	);
}
