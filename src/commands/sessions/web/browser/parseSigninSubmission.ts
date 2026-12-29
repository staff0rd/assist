import type { SigninValues } from "../../../extension/browserLink/types";

const FIELDS = ["username", "password", "code"] as const;

/** The open request and the details for it; undefined when malformed. Never log what it reads. */
export function parseSigninSubmission(
	body: unknown,
): { request: string; values: SigninValues } | undefined {
	const given = (body ?? {}) as Record<string, unknown>;
	const { request } = given;
	if (typeof request !== "string" || !request) return undefined;
	const values: SigninValues = {};
	for (const name of FIELDS) {
		const value = given[name];
		if (value === undefined) continue;
		if (typeof value !== "string" || !value) return undefined;
		values[name] = value;
	}
	return Object.keys(values).length > 0 ? { request, values } : undefined;
}
