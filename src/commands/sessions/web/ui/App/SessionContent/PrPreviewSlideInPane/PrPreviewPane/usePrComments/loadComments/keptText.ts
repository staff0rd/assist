import { removedMarkSelector } from "../../../../../../removedMarkSelector";
import { textWalker } from "../../../../../textWalker";

type KeptText = {
	/** The content's text without what a diff shows as removed, as quotes read. */
	text: string;
	/** Where the character at `index` sits in all of the content's text. */
	toContent: (index: number) => number;
};

export function keptText(root: Node): KeptText {
	const walker = textWalker(root);
	const skips: { before: number; removed: number }[] = [];
	let text = "";
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		const part = node.textContent ?? "";
		if (node.parentElement?.closest(removedMarkSelector))
			skips.push({ before: text.length, removed: part.length });
		else text += part;
	}
	return {
		text,
		toContent: (index) =>
			skips.reduce(
				(at, { before, removed }) => (before <= index ? at + removed : at),
				index,
			),
	};
}
