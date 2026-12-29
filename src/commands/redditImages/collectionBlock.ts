import { formatLocalTime } from "../../shared/formatLocalTime";
import { CollectionStopError } from "./CollectionStopError";
import { type ImageIndex, imageIndex } from "./imageIndex";
import type { PageFailure } from "./pageFailure";

/** The block that holds collection until the user runs `resume`. */
export const collectionBlock = {
	record(
		index: ImageIndex,
		{ code, reason, url, failure }: CollectionStopError,
	): void {
		index.block = {
			code,
			reason,
			url,
			at: failure?.at ?? Date.now(),
			failure,
		};
		imageIndex.save(index);
	},
	/** The page failure that caused the block, or undefined when an image download did. */
	failure({ block, lastFailure }: ImageIndex): PageFailure | undefined {
		if (!block) return undefined;
		// why: blocks saved before they kept their own failure share its time
		const latest = lastFailure?.at === block.at ? lastFailure : undefined;
		return block.failure ?? latest;
	},
	/** Why nothing may be collected, or undefined when no block is recorded. */
	stop(index: ImageIndex): CollectionStopError | undefined {
		const { block } = index;
		if (!block) return undefined;
		return new CollectionStopError(
			block.code,
			`${block.reason} at ${formatLocalTime(block.at)}, so collection is paused until \`assist reddit-images resume\` is run`,
			block.url,
			collectionBlock.failure(index),
		);
	},
};
