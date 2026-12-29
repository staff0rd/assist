import type { SigninFormRequest } from "../../../extension/browserLink/types";

const KEYS = ["frame", "usernameRef", "passwordRef", "codeRef"] as const;

export function parseSigninFormRequest(
	url: string | undefined,
	fields: Record<string, unknown>,
): SigninFormRequest | undefined {
	const request: SigninFormRequest = { op: "signin-form", url };
	for (const key of KEYS) {
		const value = fields[key];
		if (value === undefined) continue;
		if (typeof value !== "string" || !value) return undefined;
		request[key] = value;
	}
	return request;
}
