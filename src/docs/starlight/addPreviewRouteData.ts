import type { ChangedSource } from "./changedDocsPages";
import { markChangedPages } from "./markChangedPages";
import { previewPageMeta } from "./previewPageMeta";

type PreviewRoute = {
	entry: { id: string; data: { title: string } };
	sidebar: Parameters<typeof markChangedPages>[0];
	head: object[];
};

type PreviewRouteInputs = {
	/** The page's repo-relative path. */
	source: string;
	node: string;
	base: string;
	changed: ChangedSource[];
};

export function addPreviewRouteData(
	{ entry, sidebar, head }: PreviewRoute,
	{ source, node, base, changed }: PreviewRouteInputs,
): void {
	head.push(
		...previewPageMeta({
			id: entry.id,
			title: entry.data.title,
			source,
			node,
			changedPages: markChangedPages(sidebar, changed, base),
		}),
	);
}
