import chalk from "chalk";
import { collectionBlock } from "./collectionBlock";
import { collectionStatus } from "./collectionStatus";
import { DAILY_CAP, DEFAULT_MIN_SIZE } from "./constants";
import { describeFailures } from "./describeFailures";
import { type ImageIndex, imageIndex } from "./imageIndex";

export function redditImagesStatus(options: { json?: boolean }): void {
	let index: ImageIndex;
	try {
		index = imageIndex.load();
	} catch (error) {
		console.error(chalk.red(`Error: ${(error as Error).message}`));
		process.exitCode = 1;
		return;
	}
	const status = collectionStatus(index);
	if (options.json) {
		console.log(JSON.stringify(status, null, 2));
		return;
	}
	console.log(`stored: ${status.stored}`);
	console.log(`not yet returned: ${status.unserved}`);
	console.log(`stored but under ${DEFAULT_MIN_SIZE} pixels: ${status.smaller}`);
	console.log(`downloads today: ${status.downloadsToday} of ${DAILY_CAP}`);
	for (const text of describeFailures(status)) console.log(text);
	console.log(`block: ${collectionBlock.stop(index)?.message ?? "none"}`);
}
