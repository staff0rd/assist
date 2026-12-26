import type { SigninRequest } from "../../../extension/browserLink/types";

const isOptionalString = (value: unknown) =>
	value === undefined || typeof value === "string";

const KEYS = [
	"host",
	"frame",
	"usernameRef",
	"passwordRef",
	"codeRef",
	"username",
	"password",
	"code",
] as const;

export function parseSigninRequest(
	url: string | undefined,
	fields: Record<string, unknown>,
): SigninRequest | undefined {
	if (!KEYS.every((key) => isOptionalString(fields[key]))) return undefined;
	const { host, username, password, code } = fields;
	if (host === "") return undefined;
	// why: the page checks credentials against the host, so they must never travel without one
	const credentials = [username, password, code];
	if (host === undefined && credentials.some((value) => value !== undefined))
		return undefined;
	const request: SigninRequest = { op: "signin", url };
	for (const key of KEYS)
		if (fields[key] !== undefined) request[key] = fields[key] as string;
	return request;
}
