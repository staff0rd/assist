import { describe, expect, it } from "vitest";
import { formatAnsweringBrowser } from "./formatAnsweringBrowser";

const release = { id: "ab12cd", name: "Firefox 146.0" };
const dev = { id: "9f8e7d", name: "Firefox 147.0b5" };

describe("formatAnsweringBrowser", () => {
	it("names the only connected browser", () => {
		expect(formatAnsweringBrowser(release, [release])).toEqual([
			"browser: Firefox 146.0 (id ab12cd)",
		]);
	});

	it("lists the other connected browsers and how to choose one", () => {
		expect(formatAnsweringBrowser(release, [release, dev])).toEqual([
			"browser: Firefox 146.0 (id ab12cd)",
			"other browsers: Firefox 147.0b5 (id 9f8e7d) (choose one with --browser <id>)",
		]);
	});
});
