import { formatLocalTime } from "../../shared/formatLocalTime";
import { CollectionStopError } from "./CollectionStopError";
import { type ImageIndex, imageIndex } from "./imageIndex";

/** The block that holds collection until the user runs `resume`. */
export const collectionBlock = {
	record(
		index: ImageIndex,
		{ code, reason, url, failure }: CollectionStopError,
	): void {
		index.block = { code, reason, url, at: failure?.at ?? Date.now() };
		imageIndex.save(index);
	},
	/** Why nothing may be collected, or undefined when no block is recorded. */
	stop({ block, lastFailure }: ImageIndex): CollectionStopError | undefined {
		if (!block) return undefined;
		return new CollectionStopError(
			block.code,
			`${block.reason} at ${formatLocalTime(block.at)}, so collection is paused until \`assist reddit-images resume\` is run`,
			block.url,
			lastFailure?.at === block.at ? lastFailure : undefined,
		);
	},
};
