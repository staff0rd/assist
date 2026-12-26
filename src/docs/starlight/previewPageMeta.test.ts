import { describe, expect, it } from "vitest";
import { previewPageMeta } from "./previewPageMeta";

describe("previewPageMeta", () => {
	it("names the page, its title, its source and its serving node in the metas the extension looks for", () => {
		expect(
			previewPageMeta({
				id: "updating",
				title: "Updating",
				source: "docs/src/content/docs/updating.md",
				node: "mac",
			}),
		).toEqual([
			{
				tag: "meta",
				attrs: { name: "assist-docs-page", content: "updating" },
				content: "",
			},
			{
				tag: "meta",
				attrs: { name: "assist-docs-title", content: "Updating" },
				content: "",
			},
			{
				tag: "meta",
				attrs: {
					name: "assist-docs-source",
					content: "docs/src/content/docs/updating.md",
				},
				content: "",
			},
			{
				tag: "meta",
				attrs: { name: "assist-docs-node", content: "mac" },
				content: "",
			},
		]);
	});

	it("names the landing page as the changed pages do", () => {
		const page = { id: "", title: "A", source: "docs/index.md", node: "mac" };
		expect(previewPageMeta(page)[0].attrs.content).toBe("index");
	});

	it("lists the changed pages in a meta only when there are some", () => {
		const page = { id: "a", title: "A", source: "docs/a.md", node: "mac" };
		const changedPages = [{ id: "a", version: "v", href: "/a/", label: "A" }];
		expect(previewPageMeta({ ...page, changedPages }).at(-1)).toEqual({
			tag: "meta",
			attrs: {
				name: "assist-docs-changes",
				content: JSON.stringify(changedPages),
			},
			content: "",
		});
		expect(previewPageMeta({ ...page, changedPages: [] })).toHaveLength(4);
	});
});
