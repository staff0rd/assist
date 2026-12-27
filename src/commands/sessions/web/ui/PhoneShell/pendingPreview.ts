import type { PrPreview } from "../../../shared/SessionInfoBase";

const NATIVE_CARD_KINDS = new Set(["question", "check", "browser-request"]);

/** The selected preview when it shows as a preview card, not a native card. */
export function pendingPreview(selected: PrPreview | undefined) {
	if (!selected || NATIVE_CARD_KINDS.has(selected.kind ?? "pr"))
		return undefined;
	return selected;
}
