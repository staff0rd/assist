import { copyFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";

/** Builds the plugin that `ASSIST_DOCS_REVIEW` names, with the files it serves
 * beside it. */
export async function buildDocsReview(outdir: string): Promise<void> {
	await build({
		entryPoints: {
			plugin: "src/docs/review/docsReviewPlugin.ts",
			routeData: "src/docs/review/docsReviewRouteData.ts",
		},
		bundle: true,
		format: "esm",
		platform: "node",
		packages: "external",
		target: "node22",
		outdir,
	});
	await build({
		entryPoints: {
			changes: "docs/src/previewChanges.ts",
			reload: "docs/src/previewReload.ts",
		},
		bundle: true,
		format: "esm",
		target: "es2022",
		// why: docs/tsconfig.json extends astro's, which is only there once the docs
		// dependencies are installed
		tsconfig: "tsconfig.json",
		outdir,
	});
	copyFileSync("docs/src/styles/diff.css", join(outdir, "diff.css"));
}
