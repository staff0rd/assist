import type { ConsoleRequest } from "../../../extension/browserLink/types";

export function parseConsoleRequest(
	url: string | undefined,
	fields: Record<string, unknown>,
): ConsoleRequest | undefined {
	const { all, sinceMs, grep, limit } = fields;
	if (all !== undefined && typeof all !== "boolean") return undefined;
	if (!optionalPositive(sinceMs) || !optionalString(grep)) return undefined;
	if (!optionalPositive(limit) || (limit && !Number.isInteger(limit)))
		return undefined;
	return { op: "console", url, all, sinceMs, grep, limit };
}

function optionalPositive(value: unknown): value is number | undefined {
	return value === undefined || (typeof value === "number" && value > 0);
}

function optionalString(value: unknown): value is string | undefined {
	return value === undefined || typeof value === "string";
}
