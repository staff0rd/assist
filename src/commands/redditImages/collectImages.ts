import { snapshotFailure } from "./snapshotFailure";
import { CollectionStopError } from "./CollectionStopError";
import { collectImage } from "./collectImage";
import { FEED_URL, MAX_PAGES, SMALL_RECORD_LIMIT } from "./constants";
import { dailyDownloads } from "./dailyDownloads";
import type { ImageIndex } from "./imageIndex";
import { loadFeedPage } from "./loadFeedPage";
import { nextFeedUrl } from "./nextFeedUrl";
import { readFeedPage } from "./readFeedPage";

/** Adds `wanted` new images of at least `minSize` to the index, following the feed from its first page; throws when it stops short. */
export async function collectImages(
	index: ImageIndex,
	wanted: number,
	minSize: number,
): Promise<void> {
	const seen = new Set([
		...index.images.map(({ sourceUrl }) => sourceUrl),
		...Object.keys(index.rejected).filter(
			(sourceUrl) =>
				index.rejected[sourceUrl] !== "small" || minSize >= SMALL_RECORD_LIMIT,
		),
	]);
	let missing = wanted;
	let url: string | undefined = FEED_URL;
	for (let page = 0; page < MAX_PAGES; page += 1) {
		dailyDownloads.requireRoom(index);
		const loaded = await loadFeedPage(url).catch(snapshotFailure);
		for (const image of readFeedPage(loaded, minSize)) {
			if (seen.has(image.sourceUrl)) continue;
			seen.add(image.sourceUrl);
			if (await collectImage(index, image, minSize)) missing -= 1;
			if (missing === 0) return;
		}
		url = nextFeedUrl(loaded.html);
		if (!url)
			throw new CollectionStopError(
				"feed-end",
				"the r/whatthefrockk feed has no more new images",
			);
	}
	throw new CollectionStopError(
		"page-limit",
		`found no more new images in the first ${MAX_PAGES} feed pages, the most one read loads`,
	);
}
