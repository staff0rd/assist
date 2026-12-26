import { docsDiffClasses } from "./renderDiffBlock";

/** Marks removed headings in "On this page", so Result can hide them there. */
export function markRemovedHeadings(doc: Document, content: Element): void {
	const removed = new Set(
		[...content.querySelectorAll(`.${docsDiffClasses.removed}[id]`)].map(
			(heading) => `#${heading.id}`,
		),
	);
	for (const link of doc.querySelectorAll(
		"starlight-toc a, mobile-starlight-toc a",
	))
		if (removed.has(link.getAttribute("href") ?? ""))
			link.setAttribute("data-assist-removed-heading", "");
}
