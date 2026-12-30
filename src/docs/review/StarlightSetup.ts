import type { SatteriProcessor } from "./siteMarkdownReader";

/** What a Starlight plugin is given to set itself up with. */
export type StarlightSetup = {
	command: string;
	config: { head?: object[]; customCss?: string[] };
	astroConfig: {
		root: URL;
		base: string;
		markdown: {
			processor?: SatteriProcessor;
			gfm?: unknown;
			smartypants?: unknown;
		};
	};
	logger: { warn(message: string): void };
	updateConfig(config: object): void;
	addIntegration(integration: object): void;
	addRouteMiddleware(middleware: { entrypoint: string }): void;
};
