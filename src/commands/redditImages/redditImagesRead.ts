import chalk from "chalk";
import { type ReadResult, readImages } from "./readImages";
import { describeFailure } from "./describeFailure";

function describeShortfall({ images, shortfall }: ReadResult): string {
	if (!shortfall) return "";
	const { repeated, missing, reason, url } = shortfall;
	const counts = [
		`${images.length - repeated} of ${images.length + missing} images are new`,
		repeated && `${repeated} returned before`,
		missing && `${missing} missing`,
	].filter(Boolean);
	return `${counts.join(", ")}: ${reason}${url ? ` (${url})` : ""}${shortfall.failure ? `\n${describeFailure(shortfall.failure)}` : ""}`;
}

export async function redditImagesRead(options: {
	count: number;
	minSize: number;
	json?: boolean;
}): Promise<void> {
	let result: ReadResult;
	try {
		result = await readImages(options.count, options.minSize);
	} catch {
		console.error(chalk.red("Error reading the local Reddit image store"));
		process.exitCode = 1;
		return;
	}
	if (options.json) console.log(JSON.stringify(result, null, 2));
	else for (const { path } of result.images) console.log(path);
	if (result.shortfall) console.error(chalk.yellow(describeShortfall(result)));
	if (result.images.length === 0) process.exitCode = 1;
}
