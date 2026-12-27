import type { PrPreview } from "../../../shared/SessionInfoBase";

export function pendingBrowserRequest(selected: PrPreview | undefined) {
	return selected?.kind === "browser-request" ? selected : undefined;
}
