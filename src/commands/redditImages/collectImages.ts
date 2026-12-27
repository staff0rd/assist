import { collectImage } from "./collectImage";
import { FEED_URL } from "./constants";
import { dailyDownloads } from "./dailyDownloads";
import type { ImageIndex } from "./imageIndex";
import { loadFeedPage } from "./loadFeedPage";
import { readFeedPage } from "./readFeedPage";

/** Adds up to `wanted` new images from the first feed page to the index. */
export async function collectImages(
	index: ImageIndex,
	wanted: number,
): Promise<void> {
	dailyDownloads.requireRoom(index);
	const seen = new Set([
		...index.images.map(({ sourceUrl }) => sourceUrl),
		...Object.keys(index.rejected),
	]);
	let missing = wanted;
	for (const image of readFeedPage(await loadFeedPage(FEED_URL))) {
		if (missing === 0) return;
		if (seen.has(image.sourceUrl)) continue;
		seen.add(image.sourceUrl);
		if (await collectImage(index, image)) missing -= 1;
	}
}
