import { FEED_URL } from "./constants";
import { pageEvidence } from "./pageEvidence";
import { pageStop } from "./pageStop";
import { tagAttributes } from "./tagAttributes";

const PARTIAL = /<faceplate-partial(?=[\s>])((?:"[^"]*"|[^">])*)>/g;
const POST_ID = /^t3_\w+$/;

function cursorOf(tag: string): string | null {
	const { slot, src = "" } = tagAttributes(tag);
	return slot === "load-after"
		? new URL(src, FEED_URL).searchParams.get("after")
		: null;
}

/** The ordinary address of the feed page after this one, or undefined on the last page. */
export function nextFeedUrl({
	url,
	html,
}: {
	url: string;
	html: string;
}): string | undefined {
	const cursor = [...html.matchAll(PARTIAL)]
		.map(([, tag]) => cursorOf(tag))
		.find((after) => after !== null);
	if (!cursor) return undefined;
	const postId = [
		cursor,
		Buffer.from(cursor, "base64").toString("latin1"),
	].find((id) => POST_ID.test(id));
	if (!postId)
		throw pageStop(
			pageEvidence(html, url),
			url,
			"unknown-next-page",
			"could not tell which Reddit page comes next",
		);
	// why: the cursor's own address is Reddit's internal endpoint, not a page
	return `${FEED_URL}?after=${postId}`;
}
