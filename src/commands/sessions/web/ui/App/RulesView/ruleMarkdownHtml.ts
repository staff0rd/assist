import { renderTranscriptMarkdown } from "../SessionContent/SessionArea/TranscriptArea/TranscriptPane/TranscriptRow/TextRow/renderTranscriptMarkdown";
import { highlightSegments } from "./highlightSegments";

function markMatches(doc: Document, pattern: RegExp) {
	const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
	const nodes: Text[] = [];
	while (walker.nextNode()) nodes.push(walker.currentNode as Text);
	for (const node of nodes)
		node.replaceWith(
			...highlightSegments(node.data, pattern).map(({ text, match }) => {
				if (!match) return text;
				const mark = doc.createElement("mark");
				mark.textContent = text;
				return mark;
			}),
		);
}

/** Only web links stay clickable: a relative path in a rule is not a route in this app. */
function openLinksInNewTab(doc: Document) {
	for (const link of doc.querySelectorAll("a")) {
		if (/^https?:/i.test(link.getAttribute("href") ?? "")) {
			link.target = "_blank";
			link.rel = "noopener noreferrer";
		} else link.removeAttribute("href");
	}
}

export function ruleMarkdownHtml(text: string, pattern?: RegExp): string {
	const doc = new DOMParser().parseFromString(
		renderTranscriptMarkdown(text),
		"text/html",
	);
	openLinksInNewTab(doc);
	if (pattern) markMatches(doc, pattern);
	return doc.body.innerHTML;
}
