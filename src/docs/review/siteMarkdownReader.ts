import type { DocsPageContext } from "../starlight/docsDiffPlugin";

export type SiteSatteri = {
	markdownToHtml(source: string, options: object): unknown;
};

export type SatteriProcessor = {
	name: string;
	options: {
		mdastPlugins: unknown[];
		hastPlugins: unknown[];
		features: Record<string, unknown>;
	};
};

type MarkdownConfig = { gfm?: unknown; smartypants?: unknown };

/** Reads the committed version of a page as the site reads the current one, so
 * that whatever the site's own plugins do to a block is not seen as a change. */
export function siteMarkdownReader(
	satteri: SiteSatteri,
	{ options }: SatteriProcessor,
	{ gfm, smartypants }: MarkdownConfig,
) {
	const sitePlugins = [...options.mdastPlugins];
	return (source: string, { fileURL, data }: DocsPageContext): unknown => {
		let read: unknown;
		const capture = {
			name: "assist-docs-committed",
			options: { position: true },
			// why: the tree is freed after the read, and its ids mean nothing to the page it is compared with
			after(root: unknown) {
				read = JSON.parse(
					JSON.stringify(root, (key, value) =>
						key === "_id" || key === "_resolver" ? undefined : value,
					),
				);
			},
		};
		const done = satteri.markdownToHtml(source, {
			mdastPlugins: [...sitePlugins, capture],
			features: {
				gfm: gfm !== false,
				smartPunctuation: smartypants !== false,
				...options.features,
			},
			fileURL,
			data: {
				astro: {
					frontmatter: structuredClone(data.astro?.frontmatter ?? {}),
					headings: [],
					localImagePaths: new Set(),
					remoteImagePaths: new Set(),
				},
			},
		});
		return done instanceof Promise ? done.then(() => read) : read;
	};
}
