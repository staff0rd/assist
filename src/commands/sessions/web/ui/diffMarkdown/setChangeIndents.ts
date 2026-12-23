/** Counts the indents between a change and the pane's edge, so its bar can be
 * drawn at that edge however deep the change sits in a list. */
export function setChangeIndents(root: HTMLElement): void {
	for (const change of root.querySelectorAll<HTMLElement>("[data-change]")) {
		let indents = 0;
		let at = change.parentElement;
		while (at && at !== root && at.tagName !== "BLOCKQUOTE") {
			if (at.tagName === "UL" || at.tagName === "OL") indents += 1;
			at = at.parentElement;
		}
		if (at === root) indents += 1;
		if (indents !== 1)
			change.style.setProperty("--change-indent", String(indents));
	}
}
