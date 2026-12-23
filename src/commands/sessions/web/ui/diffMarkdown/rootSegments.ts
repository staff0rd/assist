import type { MarkdownSegment } from "../../../../backlog/web/ui/components/splitMarkdownSegments";

function diagramIn(node: Node): HTMLElement | null {
	if (!(node instanceof HTMLElement)) return null;
	if (node.dataset.diagram !== undefined) return node;
	return node.dataset.change
		? node.querySelector<HTMLElement>(":scope > [data-diagram]")
		: null;
}

export function rootSegments(root: HTMLElement): MarkdownSegment[] {
	const segments: MarkdownSegment[] = [];
	for (const node of root.childNodes) {
		const diagram = diagramIn(node);
		const key = String(segments.length);
		if (diagram) {
			const change = diagram.parentElement?.dataset.change;
			segments.push({
				type: "mermaid",
				key: `mermaid-${key}`,
				source: diagram.dataset.diagram ?? "",
				...(change === "added" || change === "removed" ? { change } : {}),
			});
			continue;
		}
		const holder = root.ownerDocument.createElement("div");
		holder.append(node.cloneNode(true));
		const last = segments.at(-1);
		if (last?.type === "html") last.html += holder.innerHTML;
		else
			segments.push({ type: "html", key: `md-${key}`, html: holder.innerHTML });
	}
	return segments;
}
