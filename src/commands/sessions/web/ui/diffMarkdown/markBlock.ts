import type { MarkdownBlock } from "./childBlocks";

// why: the others clip or restyle a mark drawn outside their box, so they get a wrapper
const MARKED_DIRECTLY = /^(?:P|H[1-6]|UL|OL|LI)$/;

export function markBlock(
	{ nodes }: MarkdownBlock,
	change: "added" | "removed" | "reworded",
): void {
	const [first] = nodes;
	if (first instanceof HTMLElement && MARKED_DIRECTLY.test(first.tagName)) {
		first.dataset.change = change;
		return;
	}
	const wrapper = (first.ownerDocument ?? document).createElement("div");
	wrapper.dataset.change = change;
	if (first instanceof HTMLElement && first.tagName === "SUMMARY") {
		wrapper.append(...first.childNodes);
		first.append(wrapper);
		return;
	}
	first.before(wrapper);
	wrapper.append(...nodes);
}
