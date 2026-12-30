import { applyBlockDiff } from "./applyBlockDiff";
import type { DiffVisitorContext } from "./applyEdit";
import type { DocsSite } from "./DocsSite";
import { declaredScreenshots } from "./declaredScreenshots";
import { diffBlocks } from "./diffBlocks";
import { docsPagePath } from "./docsPagePath";
import { readHeadSource } from "./readHeadSource";
import { diffHtml, docsDiffClasses } from "./renderDiffBlock";
import { type MdastNode, toDiffBlocks } from "./toDiffBlocks";

export type DocsPageContext = {
	fileURL: URL | undefined;
	sourceFormat?: string;
	data: { astro?: { frontmatter?: { screenshots?: unknown } } };
};

export function docsDiffPlugin(
	site: DocsSite,
	parseMarkdown: (source: string, page: DocsPageContext) => unknown,
) {
	return (page: DocsPageContext) => {
		const path = docsPagePath(site, page.fileURL);
		// why: MDX fails to compile with the raw HTML that marks are made of
		if (!path || page.sourceFormat === "mdx") return undefined;
		const declared = new Set(declaredScreenshots(page.data).keys());
		return {
			name: "assist-docs-diff",
			options: { position: true },
			after(root: MdastNode, ctx: DiffVisitorContext) {
				const head = readHeadSource(site.repoRoot, path);
				if (head === undefined) {
					ctx.prependChild(root, [
						diffHtml(`<p class="${docsDiffClasses.newPage}">New page</p>`),
					]);
					return undefined;
				}
				const mark = (headRoot: unknown) => {
					const diff = diffBlocks(
						toDiffBlocks(headRoot as MdastNode, head),
						toDiffBlocks(root, ctx.source),
					);
					applyBlockDiff(root, diff, { declared, head }, ctx);
				};
				const headRoot = parseMarkdown(head, page);
				if (headRoot instanceof Promise) return headRoot.then(mark);
				return mark(headRoot);
			},
		};
	};
}
