import type { PostImage } from "./extractPostImages";
import { nextFeedUrl } from "./nextFeedUrl";
import { readFeedPage } from "./readFeedPage";

export type FeedPage = {
	images: PostImage[];
	nextUrl?: string;
	/** Why nothing can be read after `images`. */
	stop?: Error;
};

/** Everything a read needs from a loaded page, so that a failed one is known while its tab is still open. */
export function checkFeedPage(
	page: { url: string; html: string },
	minSize: number,
): FeedPage {
	let images: PostImage[] = [];
	try {
		images = readFeedPage(page, minSize);
		return { images, nextUrl: nextFeedUrl(page) };
	} catch (error) {
		return { images, stop: error as Error };
	}
}
