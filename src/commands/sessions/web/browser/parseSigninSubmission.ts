import type { SigninValues } from "../../../extension/browserLink/types";

const FIELDS = ["username", "password", "code"] as const;

/** `host`, when given, is the only site the values may go to. */
export type SigninSubmission = {
	request: string;
	host?: string;
	values: SigninValues;
};

/** The open request and the details for it; undefined when malformed. Never log what it reads. */
export function parseSigninSubmission(
	body: unknown,
): SigninSubmission | undefined {
	const given = (body ?? {}) as Record<string, unknown>;
	const { request, host } = given;
	if (typeof request !== "string" || !request) return undefined;
	if (host !== undefined && typeof host !== "string") return undefined;
	const values: SigninValues = {};
	for (const name of FIELDS) {
		const value = given[name];
		if (value === undefined) continue;
		if (typeof value !== "string" || !value) return undefined;
		values[name] = value;
	}
	return Object.keys(values).length > 0
		? { request, ...(host !== undefined && { host }), values }
		: undefined;
}
