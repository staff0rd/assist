import chalk from "chalk";
import { failureScreenshots } from "./failureScreenshots";
import { imageIndex } from "./imageIndex";
import { withReadLock } from "./withReadLock";

/** Clears the block under the read lock, since a running read would write it back. */
async function clearBlock(): Promise<boolean> {
	return withReadLock(async () => {
		const index = imageIndex.load();
		if (!index.block) return false;
		delete index.block;
		imageIndex.save(index);
		failureScreenshots.prune(index);
		return true;
	});
}

export async function redditImagesResume(): Promise<void> {
	try {
		console.log(
			(await clearBlock())
				? "block cleared; the next read that needs more images collects them"
				: "no block is recorded; nothing to clear",
		);
	} catch (error) {
		console.error(chalk.red(`Error: ${(error as Error).message}`));
		process.exitCode = 1;
	}
}
