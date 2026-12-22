import type { ActionRequest } from "../../../extension/browserLink/types";
import { isElementRef } from "./isElementRef";

export function parseActionRequest(
	url: string | undefined,
	fields: Record<string, unknown>,
): ActionRequest | undefined {
	const { op, ref, text, submit } = fields;
	if (!isElementRef(ref)) return undefined;
	if (op === "click") return { op, url, ref };
	if (typeof text !== "string") return undefined;
	if (submit !== undefined && typeof submit !== "boolean") return undefined;
	return { op: "type", url, ref, text, submit };
}
