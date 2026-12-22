export function userDbOnlyKeyError(
	key: string,
): { ok: false; errors: string[] } | undefined {
	if (key.split(/[.[]/)[0] !== "sharedRules") return undefined;
	return {
		ok: false,
		errors: [
			`"${key}" is read only from user (db). Change it with 'assist rules shared'`,
		],
	};
}
