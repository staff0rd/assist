import chalk from "chalk";
import { describeShortfall } from "./describeShortfall";
import { readImages } from "./readImages";
import { unreadableStore } from "./unreadableStore";

export async function redditImagesRead(options: {
	count: number;
	minSize: number;
	json?: boolean;
}): Promise<void> {
	const result = await readImages(options.count, options.minSize).catch(
		(error) => unreadableStore(options.count, error),
	);
	const { outcome } = result.collection;
	const unsuccessful = outcome === "failed" || outcome === "paused";
	if (options.json) console.log(JSON.stringify(result, null, 2));
	else for (const { path } of result.images) console.log(path);
	if (result.shortfall) {
		const text = describeShortfall(result, result.shortfall);
		console.error(unsuccessful ? chalk.yellow(text) : text);
	}
	if (unsuccessful) process.exitCode = 1;
}
