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
		expect(stopOf(html)).toMatchObject({
			code: "unconfirmed-feed",
			url: FEED_URL,
		});
	});

	it("stops on a page served from a signed-in pool", () => {
		const html = feed.replace('"logged-out"', '"logged-in"');
		expect(stopOf(html)).toMatchObject({ code: "signed-in" });
	});

	it("stops on a page without the Reddit app", () => {
		const html = "<body>whoa there, pardner!</body>";
		expect(stopOf(html)).toMatchObject({ code: "blocked", url: FEED_URL });
	});

	it("tells a block shown in the app from a page without posts", () => {
		expect(stopOf(withoutPosts)).toMatchObject({ code: "no-posts" });
		const blocked = withoutPosts.replace(
			"</shreddit-app>",
			"<p>You've been blocked by network security.</p></shreddit-app>",
		);
		expect(stopOf(blocked)).toMatchObject({ code: "blocked" });
		const withoutLogin = blocked.replace('id="login-button"', "");
		expect(stopOf(withoutLogin)).toMatchObject({ code: "blocked" });
	});

	it("stops when the browser was sent elsewhere", () => {
		const url = "https://www.reddit.com/login/";
		expect(stopOf(feed, url)).toMatchObject({ code: "redirected", url });
	});
});

it("does not let a challenge marker alone decide anything", () => {
	const url = `${FEED_URL}?js_challenge=1&token=private`;
	expect(readFeedPage({ url, html: feed }, 1080)).toHaveLength(3);
	const withoutLogin = feed.replace('id="login-button"', "");
	expect(stopOf(withoutLogin, url)).toMatchObject({
		code: "unconfirmed-feed",
		url: FEED_URL,
		failure: {
			challengeMarker: true,
			loginButton: false,
			interaction: "unknown",
			reason: "could not confirm a signed-out Reddit feed",
		},
	});
});

it("tells a missing title from one it does not recognise", () => {
	expect(stopOf("<p>Hello</p>")).toMatchObject({
		failure: { hasTitle: false, title: [] },
	});
	expect(stopOf("<title>u/private</title>")).toMatchObject({
		failure: { hasTitle: true, title: [] },
	});
});

it("keeps the page title when an icon has a title of its own", () => {
	expect(
		stopOf("<title>Prove your humanity</title><svg><title>Logo</title></svg>"),
	).toMatchObject({
		code: "interactive-check",
		failure: { title: ["prove your humanity"], interaction: "required" },
	});
	expect(stopOf("<svg><title>Logo</title></svg>")).toMatchObject({
		failure: { hasTitle: false },
	});
});

it("distinguishes an automatic check from hidden prompts", () => {
	expect(
		stopOf(
			"<title>Just a moment</title><p>Checking your browser</p><button hidden>Verify you are human</button>",
		),
	).toMatchObject({
		code: "automatic-check",
		failure: {
			interaction: "automatic",
			controls: [],
			title: ["just a moment"],
		},
	});
});
it("does not infer sign-in from an unfamiliar pool", () => {
	expect(stopOf(feed.replace('"logged-out"', '"experimental"'))).toMatchObject({
		code: "unconfirmed-feed",
		failure: { pool: "other" },
	});
});
