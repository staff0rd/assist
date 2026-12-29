import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FEED_URL } from "./constants";
import { nextFeedUrl } from "./nextFeedUrl";

const feed = readFileSync(join(__dirname, "fixtures", "feed.html.txt"), "utf8");

const next = (html: string) => nextFeedUrl({ url: FEED_URL, html });

describe("nextFeedUrl", () => {
	it("turns the feed's cursor into an ordinary page address", () => {
		expect(next(feed)).toBe(
			"https://www.reddit.com/r/whatthefrockk/new/?after=t3_1ysr991",
		);
	});

	it("finds no page after the last", () => {
		expect(
			next(feed.replace(/<faceplate-partial slot="load-after"/, "<i")),
		).toBeUndefined();
	});

	it("does not mistake an unreadable cursor for the end of the feed", () => {
		expect(() =>
			next(feed.replace("after=dDNfMXlzcjk5MQ", "after=bogus")),
		).toThrow("which Reddit page comes next");
	});
});
