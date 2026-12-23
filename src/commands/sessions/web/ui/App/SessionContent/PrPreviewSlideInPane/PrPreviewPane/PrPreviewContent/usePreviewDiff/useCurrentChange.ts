import { type RefObject, useLayoutEffect } from "react";

const CURRENT = "data-change-current";

/** Highlights the change last stepped to. */
export function useCurrentChange(
	contentRef: RefObject<HTMLElement | null>,
	find: () => HTMLElement | null | undefined,
): void {
	// why: no dependencies, as editing or collapsing criteria replaces their rows
	useLayoutEffect(() => {
		const marked = contentRef.current?.querySelectorAll(`[${CURRENT}]`);
		for (const change of marked ?? []) change.removeAttribute(CURRENT);
		find()?.toggleAttribute(CURRENT, true);
	});
}
