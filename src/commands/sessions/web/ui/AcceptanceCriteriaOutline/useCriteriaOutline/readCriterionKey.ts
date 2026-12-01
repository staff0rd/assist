import type { KeyboardEvent } from "react";
import type { CriterionKeyEvent } from "./criterionKeyAction/CriterionKeyEvent";

export function readCriterionKey(
	event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
): CriterionKeyEvent {
	const field = event.currentTarget;
	return {
		key: event.key,
		shift: event.shiftKey,
		alt: event.altKey,
		ctrl: event.ctrlKey,
		caret: field.selectionStart ?? 0,
		text: field.value,
	};
}
