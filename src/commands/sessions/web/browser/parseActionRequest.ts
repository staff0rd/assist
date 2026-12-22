import type { ActionRequest } from "../../../extension/browserLink/types";

const REF_PATTERN = /^ref_(?:[a-z0-9]+_)?\d+$/;

export function parseActionRequest(
	url: string | undefined,
	fields: Record<string, unknown>,
): ActionRequest | undefined {
	const { op, ref, text, submit } = fields;
	if (typeof ref !== "string" || !REF_PATTERN.test(ref)) return undefined;
	if (op === "click") return { op, url, ref };
	if (typeof text !== "string") return undefined;
	if (submit !== undefined && typeof submit !== "boolean") return undefined;
	return { op: "type", url, ref, text, submit };
}
