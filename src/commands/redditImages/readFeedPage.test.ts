import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FEED_URL } from "./constants";
import { readFeedPage } from "./readFeedPage";

const feed = readFileSync(join(__dirname, "fixtures", "feed.html.txt"), "utf8");
const withoutPosts = feed.replace(/<shreddit-post[\s\S]*<\/shreddit-post>/, "");

function stopOf(html: string, url = FEED_URL): unknown {
	try {
		readFeedPage({ url, html }, 1080);
	} catch (error) {
		return error;
	}
	return undefined;
}

describe("readFeedPage", () => {
	it("reads the images of a signed-out feed", () => {
		expect(readFeedPage({ url: FEED_URL, html: feed }, 1080)).toHaveLength(3);
	});

	it("stops on a page without a log-in button", () => {
		const html = feed.replace('id="login-button"', "");
		expect(stopOf(html)).toMatchObject({ kind: "signed-in", url: FEED_URL });
	});

	it("stops on a page served from a signed-in pool", () => {
		const html = feed.replace('"logged-out"', '"logged-in"');
		expect(stopOf(html)).toMatchObject({ kind: "signed-in" });
	});

	it("stops on a page without the Reddit app", () => {
		const html = "<body>whoa there, pardner!</body>";
		expect(stopOf(html)).toMatchObject({ kind: "blocked", url: FEED_URL });
	});

	it("tells a block shown in the app from a page without posts", () => {
		expect(stopOf(withoutPosts)).toMatchObject({ kind: "no-posts" });
		const blocked = withoutPosts.replace(
			"</shreddit-app>",
			"<p>You've been blocked by network security.</p></shreddit-app>",
		);
		expect(stopOf(blocked)).toMatchObject({ kind: "blocked" });
		const withoutLogin = blocked.replace('id="login-button"', "");
		expect(stopOf(withoutLogin)).toMatchObject({ kind: "blocked" });
	});

	it("stops when the browser was sent elsewhere", () => {
		const url = "https://www.reddit.com/login/";
		expect(stopOf(feed, url)).toMatchObject({ kind: "blocked", url });
	});
});
