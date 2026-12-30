import { satteri } from "@astrojs/markdown-satteri";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

const rawHtmlAsText = {
	name: "raw-html-as-text",
	html(node, ctx) {
		ctx.replaceNode(node, { type: "text", value: node.value });
	},
};

const docsReviewSite = defineConfig({
	base: "/docs",
	markdown: { processor: satteri({ mdastPlugins: [rawHtmlAsText] }) },
	integrations: [
		starlight({
			title: "Fixture",
			sidebar: [{ label: "Guide", items: ["index", "other-page"] }],
			pagefind: false,
			plugins: process.env.ASSIST_DOCS_REVIEW
				? [
						(await import(process.env.ASSIST_DOCS_REVIEW)).default({
							pages: "../../docs/guide",
						}),
					]
				: [],
		}),
	],
});

export default docsReviewSite;
