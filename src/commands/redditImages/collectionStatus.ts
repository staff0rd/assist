import { collectionBlock } from "./collectionBlock";
import { DAILY_CAP, DEFAULT_MIN_SIZE } from "./constants";
import { dailyDownloads } from "./dailyDownloads";
import type { ImageIndex } from "./imageIndex";
import { showFailure, showPauseScreenshot } from "./showFailure";
import { storedImages } from "./storedImages";

/** What `status --json` prints. */
export function collectionStatus(index: ImageIndex) {
	const all = storedImages.list(index);
	const images = all.filter(storedImages.isAtLeast(DEFAULT_MIN_SIZE));
	const { block, lastFailure } = index;
	const pauseFailure = collectionBlock.failure(index);
	return {
		stored: images.length,
		unserved: images.filter(storedImages.isUnserved).length,
		smaller: all.length - images.length,
		downloadsToday: dailyDownloads.today(index),
		dailyCap: DAILY_CAP,
		block: block && {
			...block,
			failure: pauseFailure && showFailure(pauseFailure),
			screenshot: showPauseScreenshot(block, pauseFailure),
		},
		lastFailure: lastFailure && showFailure(lastFailure),
	};
}
