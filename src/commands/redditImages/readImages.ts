import { existsSync } from "node:fs";
import { join } from "node:path";
import { CollectionStopError } from "./CollectionStopError";
import { collectImages } from "./collectImages";
import { type ImageIndex, imageIndex, type StoredImage } from "./imageIndex";
import { imagesDir } from "./imagesDir";
import { withReadLock } from "./withReadLock";

type ReadImage = Omit<StoredImage, "file" | "sha256"> & { path: string };

export type ReadResult = {
	images: ReadImage[];
	shortfall?: { missing: number; reason: string; url?: string };
};

function storedImages({ images }: ImageIndex): ReadImage[] {
	return images
		.map(({ file, sha256: _, ...image }) => ({
			path: join(imagesDir(), file),
			...image,
		}))
		.filter(({ path }) => existsSync(path));
}

/** Up to `count` stored images, collecting the missing ones first. */
export function readImages(count: number): Promise<ReadResult> {
	return withReadLock(async () => {
		const index = imageIndex.load();
		const wanted = count - storedImages(index).length;
		let stop: Pick<CollectionStopError, "reason" | "url"> = {
			reason: "the first feed page has no more new images",
		};
		if (wanted > 0)
			await collectImages(index, wanted).catch((error: unknown) => {
				if (!(error instanceof CollectionStopError)) throw error;
				stop = error;
			});
		const images = storedImages(index).slice(0, count);
		const missing = count - images.length;
		if (missing === 0) return { images };
		const { reason, url } = stop;
		return { images, shortfall: { missing, reason, ...(url && { url }) } };
	});
}
