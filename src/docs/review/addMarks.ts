import type { DocsSite } from "../starlight/DocsSite";
import { docsDiffPlugin } from "../starlight/docsDiffPlugin";
import { docsRowMarksPlugin } from "../starlight/docsRowMarksPlugin";
import { docsSectionsPlugin } from "../starlight/docsSectionsPlugin";
import { loadSiteSatteri } from "./loadSiteSatteri";
import type { StarlightSetup } from "./StarlightSetup";
import {
	type SatteriProcessor,
	siteMarkdownReader,
} from "./siteMarkdownReader";

/** Adds the marks after the site's own markdown plugins, as one of those may
 * turn the HTML that marks are made of into text. */
export function addMarks(
	site: DocsSite,
	astroRoot: string,
	processor: SatteriProcessor,
	markdown: StarlightSetup["astroConfig"]["markdown"],
): void {
	const { mdastPlugins, hastPlugins } = processor.options;
	const readCommitted = siteMarkdownReader(
		loadSiteSatteri(astroRoot),
		processor,
		markdown,
	);
	mdastPlugins.push(docsDiffPlugin(site, readCommitted));
	hastPlugins.push(docsRowMarksPlugin, docsSectionsPlugin(site));
}
