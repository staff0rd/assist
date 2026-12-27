import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { dailyDownloads } from "./dailyDownloads";
import { downloadOriginal } from "./downloadOriginal";
import type { PostImage } from "./extractPostImages";
import { type ImageIndex, imageIndex, type StoredImage } from "./imageIndex";
import { imageSize } from "./imageSize";
import { imagesDir } from "./imagesDir";
import { storedImages } from "./storedImages";

function keep(
	index: ImageIndex,
	image: PostImage,
	download: string,
): StoredImage | "unsupported" | "duplicate" {
	const bytes = readFileSync(download);
	const size = imageSize(bytes);
	if (!size) return "unsupported";
	const { extension, width, height } = size;
	const sha256 = createHash("sha256").update(bytes).digest("hex");
	if (index.images.some((stored) => stored.sha256 === sha256))
		return "duplicate";
	const file = `${sha256}.${extension}`;
	renameSync(download, join(imagesDir(), file));
	const stored = { file, sha256, width, height, ...image };
	index.images.push(stored);
	return stored;
}

/** Downloads one image and stores it, or remembers why it was not kept; returns whether it is a new image of at least `minSize`. */
export async function collectImage(
	index: ImageIndex,
	image: PostImage,
	minSize: number,
): Promise<boolean> {
	mkdirSync(imagesDir(), { recursive: true });
	dailyDownloads.countAttempt(index);
	const download = join(imagesDir(), "download.part");
	try {
		await downloadOriginal(image.sourceUrl, download);
		const kept = keep(index, image, download);
		if (typeof kept === "string") index.rejected[image.sourceUrl] = kept;
		else delete index.rejected[image.sourceUrl];
		imageIndex.save(index);
		return typeof kept !== "string" && storedImages.isAtLeast(minSize)(kept);
	} finally {
		rmSync(download, { force: true });
	}
}
