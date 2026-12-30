import { describe, expect, it } from "vitest";
import { docsPagesDir } from "./docsPagesDir";

describe("docsPagesDir", () => {
	it.each([
		["index", "docs/guide/index.md", "docs/guide/"],
		["start", "docs/guide/start.md", "docs/guide/"],
		["ships/mining", "docs/guide/ships/mining.md", "docs/guide/"],
		["ships", "docs/guide/ships/index.mdx", "docs/guide/"],
		["the-ships/ore-types", "docs/guide/The Ships/Ore Types.md", "docs/guide/"],
		["start", "start.md", ""],
	])("finds the pages folder of %s from %s", (pageId, source, dir) => {
		expect(docsPagesDir({ pageId, source })).toBe(dir);
	});

	it("uses the page's own folder when its id is a custom slug", () => {
		expect(
			docsPagesDir({ pageId: "a/b/welcome", source: "docs/guide/start.md" }),
		).toBe("docs/guide/");
		expect(docsPagesDir({ pageId: "a/b/c", source: "start.md" })).toBe("");
	});

	it("covers the rest of assist's own site", () => {
		expect(
			docsPagesDir({
				pageId: "sessions/run",
				source: "docs/src/content/docs/sessions/run.md",
			}),
		).toBe("docs/src/");
	});
});
