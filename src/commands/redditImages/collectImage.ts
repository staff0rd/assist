import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { MIN_SHORT_SIDE } from "./constants";
import { dailyDownloads } from "./dailyDownloads";
import { downloadOriginal } from "./downloadOriginal";
import type { PostImage } from "./extractPostImages";
import { type ImageIndex, imageIndex } from "./imageIndex";
import { imageSize } from "./imageSize";
import { imagesDir } from "./imagesDir";

function keep(
	index: ImageIndex,
	image: PostImage,
	download: string,
): ImageIndex["rejected"][string] | undefined {
	const bytes = readFileSync(download);
	const size = imageSize(bytes);
	if (!size) return "unsupported";
	const { extension, width, height } = size;
	if (Math.min(width, height) < MIN_SHORT_SIDE) return "small";
	const sha256 = createHash("sha256").update(bytes).digest("hex");
	if (index.images.some((stored) => stored.sha256 === sha256))
		return "duplicate";
	const file = `${sha256}.${extension}`;
	renameSync(download, join(imagesDir(), file));
	index.images.push({ file, sha256, width, height, ...image });
	return undefined;
}

/** Downloads one image and stores it, or remembers why it was not kept. */
export async function collectImage(
	index: ImageIndex,
	image: PostImage,
): Promise<boolean> {
	mkdirSync(imagesDir(), { recursive: true });
	dailyDownloads.countAttempt(index);
	const download = join(imagesDir(), "download.part");
	try {
		await downloadOriginal(image.sourceUrl, download);
		const rejected = keep(index, image, download);
		if (rejected) index.rejected[image.sourceUrl] = rejected;
		imageIndex.save(index);
		return !rejected;
	} finally {
		rmSync(download, { force: true });
	}
}
