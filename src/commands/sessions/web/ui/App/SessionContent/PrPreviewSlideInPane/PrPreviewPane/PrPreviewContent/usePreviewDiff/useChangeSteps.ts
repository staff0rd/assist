import { type RefObject, useState } from "react";
import { flushSync } from "react-dom";
import type { useCriteriaDiff } from "../useCriteriaDiff";
import { changeElement } from "./changeElement";
import { revealChange } from "./revealChange";
import { useCurrentChange } from "./useCurrentChange";

const NO_TEXT = { count: 0, trailingCount: 0 };

/** Counts the changes in the text and the criteria, and steps through them. */
export function useChangeSteps(
	contentRef: RefObject<HTMLElement | null>,
	text: { count: number; trailingCount: number } | undefined,
	criteria: ReturnType<typeof useCriteriaDiff>,
) {
	const { count: textCount, trailingCount } = text ?? NO_TEXT;
	const [chosen, setChosen] = useState<number>();
	const criteriaCount = criteria?.count ?? 0;
	const count = textCount + criteriaCount;
	const current = chosen !== undefined && chosen < count ? chosen : undefined;

	const changeAt = (position: number) =>
		changeElement(
			contentRef.current,
			{ count: textCount, trailingCount, criteriaCount },
			position,
		);
	useCurrentChange(contentRef, () =>
		current === undefined ? undefined : changeAt(current),
	);

	const step = (by: 1 | -1) => {
		if (count === 0) return;
		const from = current ?? (by === 1 ? -1 : count);
		const next = (from + by + count) % count;
		flushSync(() => {
			setChosen(next);
			criteria?.expandTo(next - (textCount - trailingCount));
		});
		const change = changeAt(next);
		if (change) revealChange(change);
	};
	return { count, current, step };
}
