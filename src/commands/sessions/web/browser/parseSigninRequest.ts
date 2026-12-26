import type { SigninRequest } from "../../../extension/browserLink/types";

const isOptionalString = (value: unknown) =>
	value === undefined || typeof value === "string";

export function parseSigninRequest(
	url: string | undefined,
	{ host, username, password }: Record<string, unknown>,
): SigninRequest | undefined {
	if (typeof host !== "string" || !host) return undefined;
	if (!isOptionalString(username) || !isOptionalString(password))
		return undefined;
	return {
		op: "signin",
		url,
		host,
		...(username !== undefined && { username: username as string }),
		...(password !== undefined && { password: password as string }),
	};
}
