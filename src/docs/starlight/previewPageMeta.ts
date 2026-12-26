import { docsFeedbackMarkers } from "../../shared/docsFeedbackMarkers";
import type { ChangedPage } from "./markChangedPages";

type PreviewPage = {
	id: string;
	title: string;
	source: string;
	node: string;
	changedPages?: ChangedPage[];
};

function meta(name: string, content: string) {
	return { tag: "meta" as const, attrs: { name, content }, content: "" };
}

export function previewPageMeta(page: PreviewPage) {
	const metas = [
		// Starlight strips the landing page's id to an empty string.
		meta(docsFeedbackMarkers.pageMeta, page.id || "index"),
		meta(docsFeedbackMarkers.titleMeta, page.title),
		meta(docsFeedbackMarkers.sourceMeta, page.source),
		meta(docsFeedbackMarkers.nodeMeta, page.node),
	];
	if (page.changedPages?.length)
		metas.push(
			meta(docsFeedbackMarkers.changesMeta, JSON.stringify(page.changedPages)),
		);
	return metas;
}
