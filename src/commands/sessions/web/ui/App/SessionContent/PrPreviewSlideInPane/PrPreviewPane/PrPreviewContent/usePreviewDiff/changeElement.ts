type ChangeCounts = {
	count: number;
	trailingCount: number;
	criteriaCount: number;
};

/** The change at a position in the pane, counting the criteria between the
 * text before and after them. */
export function changeElement(
	content: HTMLElement | null,
	{ count, trailingCount, criteriaCount }: ChangeCounts,
	position: number,
): HTMLElement | null | undefined {
	const order = position - (count - trailingCount);
	if (order >= 0 && order < criteriaCount)
		return content?.querySelector<HTMLElement>(
			`[data-criterion-change="${order}"]`,
		);
	const inText = content?.querySelectorAll<HTMLElement>("[data-change]");
	return inText?.[order < 0 ? position : position - criteriaCount];
}
