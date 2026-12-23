import { afterEach, describe, expect, it, vi } from "vitest";
import { askWebServer } from "./askWebServer";

const ask = () => askWebServer("http://localhost:3100", "/api/x", "browsers");

describe("askWebServer", () => {
	afterEach(() => vi.unstubAllGlobals());

	it("returns the field it was asked for", async () => {
		vi.stubGlobal("fetch", async () => Response.json({ browsers: [1] }));
		await expect(ask()).resolves.toEqual([1]);
	});

	it.each([
		{
			when: "an older server lacks the route",
			fetch: async () => new Response("Not found", { status: 404 }),
			says: "predates the agent profile; restart it",
		},
		{
			when: "the server refuses",
			fetch: async () => Response.json({ error: "nope" }, { status: 400 }),
			says: "nope (http://localhost:3100)",
		},
		{
			when: "the server is down",
			fetch: async () => Promise.reject(new TypeError("refused")),
			says: "unreachable at http://localhost:3100",
		},
	])("explains when $when", async ({ fetch, says }) => {
		vi.stubGlobal("fetch", fetch);
		await expect(ask()).rejects.toThrow(says);
	});
});
