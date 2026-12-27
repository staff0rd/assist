import chalk from "chalk";
import { type ReadResult, readImages } from "./readImages";

function describeShortfall({ images, shortfall }: ReadResult): string {
	if (!shortfall) return "";
	const { repeated, missing, reason, url } = shortfall;
	const counts = [
		`${images.length - repeated} of ${images.length + missing} images are new`,
		repeated && `${repeated} returned before`,
		missing && `${missing} missing`,
	].filter(Boolean);
	return `${counts.join(", ")}: ${reason}${url ? ` (${url})` : ""}`;
}

export async function redditImagesRead(options: {
	count: number;
	minSize: number;
	json?: boolean;
}): Promise<void> {
	let result: ReadResult;
	try {
		result = await readImages(options.count, options.minSize);
	} catch (error) {
		console.error(chalk.red(`Error: ${(error as Error).message}`));
		process.exitCode = 1;
		return;
	}
	if (options.json) console.log(JSON.stringify(result, null, 2));
	else for (const { path } of result.images) console.log(path);
	if (result.shortfall) console.error(chalk.yellow(describeShortfall(result)));
	if (result.images.length === 0) process.exitCode = 1;
}
