import { CollectionStopError } from "./CollectionStopError";
import { collectionBlock } from "./collectionBlock";
import { collectImages } from "./collectImages";
import type { ImageIndex } from "./imageIndex";
import { storedImages } from "./storedImages";

/** Collects what the unserved images leave missing of `count`; returns why it stopped short, if it did. */
export async function collectShortfall(
	index: ImageIndex,
	count: number,
): Promise<CollectionStopError | undefined> {
	const unserved = storedImages.list(index).filter(storedImages.isUnserved);
	const wanted = count - unserved.length;
	if (wanted <= 0) return undefined;
	const held = collectionBlock.stop(index);
	if (held) return held;
	try {
		await collectImages(index, wanted);
		return undefined;
	} catch (error) {
		if (!(error instanceof CollectionStopError)) throw error;
		if (error.kind !== "blocked") return error;
		collectionBlock.record(index, error);
		return collectionBlock.stop(index);
	}
}
