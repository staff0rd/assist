import type { ReadRequest } from "../../../extension/browserLink/types";
import { isElementRef } from "./isElementRef";

export function parseReadRequest(
	url: string | undefined,
	{ interactive, frame }: Record<string, unknown>,
): ReadRequest | undefined {
	if (interactive !== undefined && typeof interactive !== "boolean")
		return undefined;
	if (frame !== undefined && !isElementRef(frame)) return undefined;
	return { op: "read", url, interactive, frame };
}
