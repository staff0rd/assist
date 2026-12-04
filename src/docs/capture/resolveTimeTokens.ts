const UNIT_MS = { m: 60_000, h: 3_600_000, d: 86_400_000 } as const;
const TOKEN = /^\{\{(ago|in):(\d+)([mhd])\}\}$/;

/** Replaces each `"{{ago:<n><m|h|d>}}"` or `"{{in:<n><m|h|d>}}"` string with that ISO time. */
export function resolveTimeTokens(value: unknown, now = Date.now()): unknown {
	if (typeof value === "string") {
		const match = TOKEN.exec(value);
		if (!match) return value;
		const offset = Number(match[2]) * UNIT_MS[match[3] as keyof typeof UNIT_MS];
		return new Date(
			now + (match[1] === "ago" ? -offset : offset),
		).toISOString();
	}
	if (Array.isArray(value)) return value.map((v) => resolveTimeTokens(v, now));
	if (value && typeof value === "object")
		return Object.fromEntries(
			Object.entries(value).map(([k, v]) => [k, resolveTimeTokens(v, now)]),
		);
	return value;
}
