import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ImageIndex, StoredImage } from "./imageIndex";
import { imagesDir } from "./imagesDir";

export const storedImages = {
	pathOf: ({ file }: StoredImage) => join(imagesDir(), file),
	isUnserved: ({ servedAt }: StoredImage) => servedAt === undefined,
	/** The index's images whose files are still there. */
	list: ({ images }: ImageIndex) =>
		images.filter((image) => existsSync(storedImages.pathOf(image))),
};
