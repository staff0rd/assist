import { readFileSync } from "node:fs";
import type { DocsReviewInputs } from "./docsReviewRouteData";

const prefix = "virtual:assist-docs-review/";

export const docsReviewModuleIds = {
	changes: `${prefix}changes.js`,
	reload: `${prefix}reload.js`,
	styles: `${prefix}diff.css`,
	routeData: `${prefix}routeData.js`,
};

/** Serves the plugin's files by name, as Vite refuses the browser files that
 * lie outside the site's workspace. */
export function docsReviewModules(filesDir: URL, inputs: DocsReviewInputs) {
	const read = (id: string) =>
		readFileSync(new URL(id.slice(prefix.length), filesDir), "utf8");
	const ids = Object.values(docsReviewModuleIds);
	return {
		name: "assist-docs-review",
		resolveId(id: string) {
			return ids.includes(id) ? `\0${id}` : undefined;
		},
		load(resolved: string) {
			const id = resolved.slice(1);
			if (resolved[0] !== "\0" || !ids.includes(id)) return undefined;
			if (id !== docsReviewModuleIds.routeData) return read(id);
			return [
				'import { getCollection } from "astro:content";',
				read(id),
				`export const onRequest = docsReviewRouteData(${JSON.stringify(inputs)}, getCollection);`,
			].join("\n");
		},
	};
}
