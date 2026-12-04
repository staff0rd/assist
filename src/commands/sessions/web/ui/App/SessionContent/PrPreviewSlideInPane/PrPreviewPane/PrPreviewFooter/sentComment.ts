import type { PrPreviewComment } from "../../../../../../../shared/SessionInfoBase";

export function sentComment({
	quote,
	note,
	on,
}: PrPreviewComment): PrPreviewComment {
	return on ? { quote, note, on } : { quote, note };
}
