const BLOCKS = new Set(["P", "UL", "OL", "PRE", "BLOCKQUOTE", "DIV", "TABLE"]);

function leadText(item: Element): string {
	const first = item.firstElementChild;
	if (first?.tagName === "P") return first.textContent ?? "";
	let text = "";
	for (const child of item.childNodes) {
		if (child instanceof Element && BLOCKS.has(child.tagName)) break;
		text += child.textContent ?? "";
	}
	return text;
}

function itemNumber(item: Element): number | undefined {
	const list = item.parentElement;
	if (list?.tagName !== "OL") return undefined;
	const start = Number(list.getAttribute("start") ?? "1");
	const siblings = [...list.children].filter((el) => el.tagName === "LI");
	return (Number.isNaN(start) ? 1 : start) + siblings.indexOf(item);
}

export function listItemLabel(item: Element): string {
	const number = itemNumber(item);
	const text = leadText(item).trim();
	return number === undefined ? text : `${number}. ${text}`;
}
