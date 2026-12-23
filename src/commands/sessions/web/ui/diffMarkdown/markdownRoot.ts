import { splitMarkdownSegments } from "../../../../backlog/web/ui/components/splitMarkdownSegments";

export function markdownRoot(content: string): HTMLElement {
	const template = document.createElement("template");
	const inert = template.content.ownerDocument;
	const root = inert.createElement("div");
	for (const segment of splitMarkdownSegments(content)) {
		if (segment.type === "html") {
			template.innerHTML = segment.html;
			root.append(template.content);
			continue;
		}
		const diagram = inert.createElement("pre");
		diagram.dataset.diagram = segment.source;
		root.append(diagram);
	}
	return root;
}
