import { satteri } from "@astrojs/markdown-satteri";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import { markdownToMdast } from "satteri";
import starlightLlmsTxt from "starlight-llms-txt";
import { docsDiffPlugin } from "../src/docs/starlight/docsDiffPlugin";
import { docsRowMarksPlugin } from "../src/docs/starlight/docsRowMarksPlugin";
import { docsSectionsPlugin } from "../src/docs/starlight/docsSectionsPlugin";
import { kbdPlugin } from "../src/docs/starlight/kbdPlugin";
import { docsView } from "../src/docs/starlight/docsView";
import { docsSidebar } from "../src/docs/starlight/docsSidebar";
import { normalizeBasePath } from "../src/docs/starlight/normalizeBasePath";
import { patchPagefindBundle } from "../src/docs/starlight/patchPagefindBundle";
import { badgePlugin } from "../src/docs/starlight/badgePlugin";
import { iconPlugin } from "../src/docs/starlight/iconPlugin";
import { screenshotsPlugin } from "../src/docs/starlight/screenshotsPlugin";
import { statusPlugin } from "../src/docs/starlight/statusPlugin";
import { docsPaths } from "../src/docs/docsPaths";
import { docsDescription } from "../src/docs/docsDescription";
import { goatCounterHead } from "../src/docs/starlight/goatCounterHead";

const base = normalizeBasePath(process.env.DOCS_BASE_PATH ?? "/");
const sidebar = docsSidebar();
const preview = process.env.NODE_ENV === "development";
const site = "https://staffordwilliams.com";
const ogImage = `${site}${base}og.png`;
const description = docsDescription;

export default defineConfig({
	site,
	base,
	vite: { server: { allowedHosts: [".ts.net"] } },
	markdown: {
		processor: satteri({
			mdastPlugins: [
				...(preview
					? [
							docsDiffPlugin(docsPaths, (source) =>
								markdownToMdast(source, {
									features: { directive: true, smartPunctuation: true },
								}),
							),
						]
					: []),
				screenshotsPlugin(base, preview),
				kbdPlugin,
				statusPlugin,
				badgePlugin,
				iconPlugin,
			],
			hastPlugins: preview
				? [docsRowMarksPlugin, docsSectionsPlugin(docsPaths)]
				: [],
		}),
	},
	integrations: [
		starlight({
			title: "assist",
			favicon: "/favicon.png",
			logo: { src: "../extension/icons/assist-128.png", alt: "" },
			sidebar,
			pagination: false,
			plugins: [
				starlightLlmsTxt({
					projectName: "assist",
					description,
					customSelectors: {
						all: [
							"figure.assist-screenshot",
							".assist-screenshot-missing",
							".assist-status-icon",
						],
					},
				}),
			],
			customCss: [
				"./src/styles/kbd.css",
				"./src/styles/screenshot.css",
				"./src/styles/dashboard.css",
				"./src/styles/header.css",
				"./src/styles/search.css",
				"./src/styles/landing.css",
				...(preview ? ["./src/styles/diff.css"] : []),
			],
			head: [
				...(preview
					? [{ tag: "script" as const, content: docsView.restoreScript }]
					: []),
				{
					tag: "script",
					content:
						"if (/(Mac|iPhone|iPod|iPad)/i.test(navigator.platform)) document.documentElement.dataset.os = 'mac';",
				},
				{
					tag: "script",
					content:
						"try { if (!localStorage.getItem('starlight-theme')) localStorage.setItem('starlight-theme', 'dark'); } catch {}",
				},
				{ tag: "meta", attrs: { property: "og:image", content: ogImage } },
				{ tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
				{ tag: "meta", attrs: { property: "og:image:height", content: "630" } },
				{
					tag: "meta",
					attrs: {
						property: "og:image:alt",
						content: `assist: ${description}`,
					},
				},
				{ tag: "meta", attrs: { name: "twitter:image", content: ogImage } },
				...goatCounterHead(
					preview ? undefined : process.env.DOCS_GOATCOUNTER_CODE,
				),
			],
			routeMiddleware: [
				"./src/homeRouteData.ts",
				...(preview ? ["./src/previewRouteData.ts"] : []),
			],
		}),
		{
			name: "assist-docs-preview",
			hooks: {
				"astro:config:setup": ({ injectScript }) => {
					injectScript("page", 'import "/src/screenshotLightbox.ts";');
					if (preview) {
						injectScript("page", 'import "/src/previewReload.ts";');
						injectScript("page", 'import "/src/previewChanges.ts";');
					}
				},
				"astro:build:done": ({ dir }) => patchPagefindBundle(dir),
			},
		},
	],
});
