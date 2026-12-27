import chalk from "chalk";
import { collectionBlock } from "./collectionBlock";
import { DAILY_CAP } from "./constants";
import { dailyDownloads } from "./dailyDownloads";
import { type ImageIndex, imageIndex } from "./imageIndex";
import { storedImages } from "./storedImages";

export function redditImagesStatus(options: { json?: boolean }): void {
	let index: ImageIndex;
	try {
		index = imageIndex.load();
	} catch (error) {
		console.error(chalk.red(`Error: ${(error as Error).message}`));
		process.exitCode = 1;
		return;
	}
	const images = storedImages.list(index);
	const status = {
		stored: images.length,
		unserved: images.filter(storedImages.isUnserved).length,
		downloadsToday: dailyDownloads.today(index),
		dailyCap: DAILY_CAP,
		block: index.block,
	};
	if (options.json) {
		console.log(JSON.stringify(status, null, 2));
		return;
	}
	console.log(`stored: ${status.stored}`);
	console.log(`not yet returned: ${status.unserved}`);
	console.log(`downloads today: ${status.downloadsToday} of ${DAILY_CAP}`);
	console.log(`block: ${collectionBlock.stop(index)?.message ?? "none"}`);
}
