import { fileURLToPath } from "node:url";
import { resolveNodeName } from "../../commands/sessions/shared/resolveNodeName";
import { docsView } from "../starlight/docsView";
import { addMarks } from "./addMarks";
import { docsReviewIntegration } from "./docsReviewIntegration";
import { docsReviewModuleIds } from "./docsReviewModules";
import { findReviewedSite } from "./findReviewedSite";
import type { StarlightSetup } from "./StarlightSetup";

function setUpReview(setup: StarlightSetup, pages: string): void {
	const { config, logger } = setup;
	const { root, base, markdown } = setup.astroConfig;
	const { processor } = markdown;
	const astroRoot = fileURLToPath(root);
	const site = findReviewedSite(astroRoot, pages);
	if (typeof site === "string")
		return logger.warn(`docs review is off: ${site}`);
	if (processor?.name !== "satteri")
		return logger.warn("docs review is off: it needs the satteri processor");

	addMarks(site, astroRoot, processor, markdown);
	setup.updateConfig({
		head: [
			{ tag: "script", content: docsView.restoreScript },
			...(config.head ?? []),
		],
		customCss: [...(config.customCss ?? []), docsReviewModuleIds.styles],
	});
	setup.addRouteMiddleware({ entrypoint: docsReviewModuleIds.routeData });
	setup.addIntegration(
		docsReviewIntegration(new URL(".", import.meta.url), {
			site,
			astroRoot,
			base,
			node: resolveNodeName(),
		}),
	);
}

/** A Starlight plugin that marks a site's uncommitted changes in `astro dev`.
 * `pages` is the folder of its pages, relative to the Astro root. */
export default function docsReviewPlugin({
	pages = "src/content/docs",
}: { pages?: string } = {}) {
	return {
		name: "assist-docs-review",
		hooks: {
			async "config:setup"(setup: StarlightSetup): Promise<void> {
				if (setup.command === "dev") setUpReview(setup, pages);
			},
		},
	};
}
