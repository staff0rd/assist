import { collectShortfall } from "./collectShortfall";
import { DEFAULT_MIN_SIZE } from "./constants";
import { describeResult } from "./describeResult";
import { failureScreenshots } from "./failureScreenshots";
import { imageIndex } from "./imageIndex";
import { storedImages } from "./storedImages";
import type { ReadResult } from "./types";
import { withReadLock } from "./withReadLock";

/** Up to `count` stored images of at least `minSize`, new ones first and then those served longest ago, after collecting any missing new ones. */
export function readImages(
	count: number,
	minSize = DEFAULT_MIN_SIZE,
): Promise<ReadResult> {
	return withReadLock(async () => {
		const index = imageIndex.load();
		const end = await collectShortfall(index, count, minSize);
		const chosen = storedImages
			.list(index)
			.filter(storedImages.isAtLeast(minSize))
			.sort((a, b) => (a.servedAt ?? 0) - (b.servedAt ?? 0))
			.slice(0, count);
		const result = describeResult(chosen, count, end);
		const servedAt = Date.now();
		for (const image of chosen) image.servedAt = servedAt;
		imageIndex.save(index);
		failureScreenshots.prune(index);
		return result;
	});
}
