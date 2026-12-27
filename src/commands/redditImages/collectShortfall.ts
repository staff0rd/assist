import { CollectionStopError } from "./CollectionStopError";
import { collectionBlock } from "./collectionBlock";
import { collectImages } from "./collectImages";
import type { ImageIndex } from "./imageIndex";
import { storedImages } from "./storedImages";

/** Collects what the unserved images of at least `minSize` leave missing of `count`; returns why it stopped short, if it did. */
export async function collectShortfall(
	index: ImageIndex,
	count: number,
	minSize: number,
): Promise<CollectionStopError | undefined> {
	const unserved = storedImages
		.list(index)
		.filter(storedImages.isAtLeast(minSize))
		.filter(storedImages.isUnserved);
	const wanted = count - unserved.length;
	if (wanted <= 0) return undefined;
	const held = collectionBlock.stop(index);
	if (held) return held;
	try {
		await collectImages(index, wanted, minSize);
		return undefined;
	} catch (error) {
		// why: a local fault, such as a file that cannot be moved, must not cost the caller the stored images
		if (!(error instanceof CollectionStopError))
			return new CollectionStopError(
				"unavailable",
				`collection failed: ${(error as Error).message}`,
			);
		if (error.kind !== "blocked") return error;
		collectionBlock.record(index, error);
		return collectionBlock.stop(index);
	}
}
