import { docsDiffClasses } from "./renderDiffBlock";

const { reworded, ...whole } = docsDiffClasses;
const wholeBlock = Object.values(whole)
	.map((name) => `.${name}`)
	.join(",");

export function findChanges(content: Element): Element[][] {
	const changes: Element[][] = [];
	for (const element of content.querySelectorAll(
		`${wholeBlock},.${reworded}`,
	)) {
		if (element.parentElement?.closest(wholeBlock)) continue;
		const previous = changes.at(-1);
		const last = previous?.at(-1);
		if (
			last === element.previousElementSibling &&
			!last?.classList.contains(reworded) &&
			!element.classList.contains(reworded)
		)
			previous?.push(element);
		else changes.push([element]);
	}
	return changes;
}
