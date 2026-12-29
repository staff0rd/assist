import { CollectionStopError } from "./CollectionStopError";
import { collectionBlock } from "./collectionBlock";
import { collectImages } from "./collectImages";
import type { CollectionEnd } from "./describeCollection";
import { failureScreenshots } from "./failureScreenshots";
import type { ImageIndex } from "./imageIndex";
import { stopPolicy } from "./stopPolicy";
import { storedImages } from "./storedImages";

/** The system error code alone, since the message names local paths. */
function errorCode(error: unknown): string {
	const { code } = error as NodeJS.ErrnoException;
	return typeof code === "string" && /^E[A-Z]+$/.test(code) ? ` (${code})` : "";
}

function endOf(index: ImageIndex, error: unknown): CollectionEnd {
	// why: a local fault, such as a file that cannot be moved, must not cost the caller the stored images
	if (!(error instanceof CollectionStopError))
		return {
			outcome: "failed",
			stop: new CollectionStopError(
				"local-error",
				`collection failed locally${errorCode(error)}`,
			),
		};
	if (error.failure) {
		const { failure, capture } = error;
		failure.screenshot = failureScreenshots.save(failure.at, capture);
		index.lastFailure = failure;
	}
	const { outcome = "failed", pauses } = stopPolicy(error.code);
	if (!pauses) return { outcome, stop: error };
	collectionBlock.record(index, error);
	return { outcome, stop: collectionBlock.stop(index) };
}

/** Collects what the unserved images of at least `minSize` leave missing of `count`; returns how that ended, and why when it stopped short. */
export async function collectShortfall(
	index: ImageIndex,
	count: number,
	minSize: number,
): Promise<CollectionEnd> {
	const unserved = storedImages
		.list(index)
		.filter(storedImages.isAtLeast(minSize))
		.filter(storedImages.isUnserved);
	const wanted = count - unserved.length;
	if (wanted <= 0) return { outcome: "cached" };
	const held = collectionBlock.stop(index);
	if (held) return { outcome: "paused", stop: held };
	try {
		await collectImages(index, wanted, minSize);
		return { outcome: "completed" };
	} catch (error) {
		return endOf(index, error);
	}
}
