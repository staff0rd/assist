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

	it("marks the agent's browser, whether it answered or not", () => {
		const agent = { ...dev, agentProfile: "assist-agent" };
		expect(formatAnsweringBrowser(agent, [agent, release])).toEqual([
			"browser: Firefox 147.0b5 (id 9f8e7d, agent profile assist-agent)",
			"other browsers: Firefox 146.0 (id ab12cd) (choose one with --browser <id>)",
		]);
		expect(formatAnsweringBrowser(release, [agent, release])[1]).toContain(
			"Firefox 147.0b5 (id 9f8e7d, agent profile assist-agent)",
		);
	});

	it("says when an older web server names no browser", () => {
		expect(formatAnsweringBrowser(undefined, undefined)).toEqual([
			"browser: not named (the assist web server predates browser naming; restart it)",
		]);
	});
});
