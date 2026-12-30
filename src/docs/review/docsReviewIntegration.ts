import { docsReviewModuleIds, docsReviewModules } from "./docsReviewModules";
import type { DocsReviewInputs } from "./docsReviewRouteData";

type AstroSetup = {
	injectScript(stage: "page", content: string): void;
	updateConfig(config: object): void;
};

export function docsReviewIntegration(filesDir: URL, inputs: DocsReviewInputs) {
	const { reload, changes } = docsReviewModuleIds;
	return {
		name: "assist-docs-review",
		hooks: {
			"astro:config:setup"({ injectScript, updateConfig }: AstroSetup) {
				updateConfig({
					vite: { plugins: [docsReviewModules(filesDir, inputs)] },
				});
				for (const id of [reload, changes])
					injectScript("page", `import ${JSON.stringify(id)};`);
			},
		},
	};
}
