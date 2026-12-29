import { type CollectionEnd, describeCollection } from "./describeCollection";
import type { StoredImage } from "./imageIndex";
import { showFailure } from "./showFailure";
import { storedImages } from "./storedImages";
import type { ReadImage, ReadResult } from "./types";

function describeImage(image: StoredImage): ReadImage {
	const { file: _, sha256: __, servedAt: ___, ...rest } = image;
	return { path: storedImages.pathOf(image), ...rest };
}

/** What a read of `count` images returns, given the ones `chosen` and how collection ended. */
export function describeResult(
	chosen: StoredImage[],
	count: number,
	end: CollectionEnd,
): ReadResult {
	const result: ReadResult = {
		images: chosen.map(describeImage),
		collection: describeCollection(end),
	};
	const { stop } = end;
	if (stop)
		result.shortfall = {
			repeated: chosen.filter(({ servedAt }) => servedAt !== undefined).length,
			missing: count - chosen.length,
			reason: stop.reason,
			...(stop.failure && { failure: showFailure(stop.failure) }),
			...(stop.url && { url: stop.url }),
		};
	return result;
}
