import chalk from "chalk";
import { collectionBlock } from "./collectionBlock";
import { DAILY_CAP, DEFAULT_MIN_SIZE } from "./constants";
import { dailyDownloads } from "./dailyDownloads";
import { type ImageIndex, imageIndex } from "./imageIndex";
import { storedImages } from "./storedImages";
import { describeFailure } from "./describeFailure";

export function redditImagesStatus(options: { json?: boolean }): void {
	let index: ImageIndex;
	try {
		index = imageIndex.load();
	} catch (error) {
		console.error(chalk.red(`Error: ${(error as Error).message}`));
		process.exitCode = 1;
		return;
	}
	const all = storedImages.list(index);
	const images = all.filter(storedImages.isAtLeast(DEFAULT_MIN_SIZE));
	const status = {
		stored: images.length,
		unserved: images.filter(storedImages.isUnserved).length,
		smaller: all.length - images.length,
		downloadsToday: dailyDownloads.today(index),
		dailyCap: DAILY_CAP,
		block: index.block,
		lastFailure: index.lastFailure,
	};
	if (options.json) {
		console.log(JSON.stringify(status, null, 2));
		return;
	}
	console.log(`stored: ${status.stored}`);
	console.log(`not yet returned: ${status.unserved}`);
	console.log(`stored but under ${DEFAULT_MIN_SIZE} pixels: ${status.smaller}`);
	console.log(`downloads today: ${status.downloadsToday} of ${DAILY_CAP}`);
	if (index.lastFailure) {
		const paused = index.block?.at === index.lastFailure.at;
		console.log(
			describeFailure(
				index.lastFailure,
				`latest page failure (${paused ? "collection is paused by it" : "historical, not pausing collection"})`,
			),
		);
	}
	console.log(`block: ${collectionBlock.stop(index)?.message ?? "none"}`);
}
