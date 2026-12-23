export function splitAtDivider(root: HTMLElement): [HTMLElement, HTMLElement] {
	const after = root.ownerDocument.createElement("div");
	for (const divider of root.querySelectorAll("[data-parts-divider]")) {
		const mark = divider.closest<HTMLElement>("[data-change]");
		const block = mark ?? divider;
		if (mark?.dataset.change !== "removed")
			while (block.nextSibling) after.append(block.nextSibling);
		block.remove();
	}
	return [root, after];
}
