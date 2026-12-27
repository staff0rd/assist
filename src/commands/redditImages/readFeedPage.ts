import { CollectionStopError } from "./CollectionStopError";
import { extractPostImages, type PostImage } from "./extractPostImages";
import { tagAttributes } from "./tagAttributes";

const APP = /<shreddit-app(?=[\s>])((?:"[^"]*"|[^">])*)>/;
const LOGIN_BUTTON = /<a\s[^>]*\bid="login-button"/;
const BLOCK_TEXT =
	/blocked by network security|whoa there, pardner|too many requests|prove your humanity|you've been blocked/i;

const FEED_PATH = /^\/r\/whatthefrockk(?:\/|$)/i;

function requireFeedUrl(url: string): void {
	const { protocol, hostname, pathname } = new URL(url);
	if (
		protocol !== "https:" ||
		hostname !== "www.reddit.com" ||
		!FEED_PATH.test(pathname)
	)
		throw new CollectionStopError(
			"blocked",
			"Reddit sent the browser to a page other than the r/whatthefrockk feed",
			url,
		);
}

/** The images on a loaded feed page; throws when it is a block, is not signed out, or has no posts. */
export function readFeedPage(
	{ url, html }: { url: string; html: string },
	minSize: number,
): PostImage[] {
	requireFeedUrl(url);
	// why: Reddit's scripts name its block messages on every page
	const markup = html.replace(/<script\b.*?<\/script>/gis, "");
	const app = APP.exec(markup);
	if (!app)
		throw new CollectionStopError(
			"blocked",
			"Reddit returned a block or check page instead of the feed",
			url,
		);
	const { posts, images } = extractPostImages(markup, minSize);
	// why: before the sign-in check, since a block page may lack the log-in button too
	if (posts === 0 && BLOCK_TEXT.test(markup))
		throw new CollectionStopError(
			"blocked",
			"Reddit returned a block page instead of the feed",
			url,
		);
	const pool = tagAttributes(app[1])["microapp-pool"];
	if (!LOGIN_BUTTON.test(markup) || (pool && pool !== "logged-out"))
		throw new CollectionStopError(
			"signed-in",
			"the Reddit page appears to be signed in to an account; images are collected only while signed out, so sign out of Reddit in the agent browser",
			url,
		);
	if (posts > 0) return images;
	throw new CollectionStopError(
		"no-posts",
		"the Reddit page loaded without any r/whatthefrockk posts",
		url,
	);
}
