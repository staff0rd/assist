import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { docsPaths } from "../../src/docs/docsPaths";
import { addPreviewRouteData } from "../../src/docs/starlight/addPreviewRouteData";
import { changedDocsPages } from "../../src/docs/starlight/changedDocsPages";
import { resolveNodeName } from "../../src/commands/sessions/shared/resolveNodeName";

export const onRequest = defineRouteMiddleware(({ locals }) => {
	const { entry } = locals.starlightRoute;
	const { previewError } = entry.data as { previewError?: string };
	if (previewError)
		throw new Error(`docs/${entry.filePath} frontmatter:\n${previewError}`);
	addPreviewRouteData(locals.starlightRoute, {
		source: `docs/${entry.filePath}`,
		node: resolveNodeName(),
		base: import.meta.env.BASE_URL,
		changed: changedDocsPages(docsPaths),
	});
});
