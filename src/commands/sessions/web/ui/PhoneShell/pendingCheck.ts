import type { PrPreview } from "../../../shared/SessionInfoBase";

export function pendingCheck(selected: PrPreview | undefined) {
	return selected?.kind === "check" ? selected : undefined;
}
