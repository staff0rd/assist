import { resolve } from "node:path";
import type { DocsSite } from "../starlight/DocsSite";
import { addPreviewRouteData } from "../starlight/addPreviewRouteData";
import { changedDocsPages } from "../starlight/changedDocsPages";
import { repoPath } from "../starlight/repoPath";

export type DocsReviewInputs = {
	site: DocsSite;
	astroRoot: string;
	base: string;
	node: string;
};

type Entry = { id: string; filePath?: string };

type RouteContext = {
	locals: {
		starlightRoute: Parameters<typeof addPreviewRouteData>[0] & {
			entry: Entry;
		};
	};
};

export function docsReviewRouteData(
	{ site, astroRoot, base, node }: DocsReviewInputs,
	getCollection: (name: "docs") => Promise<Entry[]>,
) {
	const sourceOf = (filePath: string) =>
		repoPath(site.repoRoot, resolve(astroRoot, filePath));
	return async ({ locals }: RouteContext): Promise<void> => {
		const route = locals.starlightRoute;
		if (!route.entry.filePath) return;
		const ids = new Map(
			(await getCollection("docs")).flatMap(({ id, filePath }) =>
				filePath ? [[sourceOf(filePath), id] as const] : [],
			),
		);
		addPreviewRouteData(route, {
			source: sourceOf(route.entry.filePath),
			node,
			base,
			changed: changedDocsPages(site, (path) => ids.get(path)),
		});
	};
}
