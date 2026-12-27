import { collectShortfall } from "./collectShortfall";
import { imageIndex, type StoredImage } from "./imageIndex";
import { storedImages } from "./storedImages";
import { withReadLock } from "./withReadLock";

type ReadImage = Omit<StoredImage, "file" | "sha256" | "servedAt"> & {
	path: string;
};

export type ReadResult = {
	images: ReadImage[];
	/** Why some images are not new: `repeated` ones come last in `images`, `missing` ones are not there at all. */
	shortfall?: {
		repeated: number;
		missing: number;
		reason: string;
		url?: string;
	};
};

function describeImage(image: StoredImage): ReadImage {
	const { file: _, sha256: __, servedAt: ___, ...rest } = image;
	return { path: storedImages.pathOf(image), ...rest };
}

/** Up to `count` stored images, new ones first and then those served longest ago, after collecting any missing new ones. */
export function readImages(count: number): Promise<ReadResult> {
	return withReadLock(async () => {
		const index = imageIndex.load();
		const stop = await collectShortfall(index, count);
		const chosen = storedImages
			.list(index)
			.sort((a, b) => (a.servedAt ?? 0) - (b.servedAt ?? 0))
			.slice(0, count);
		const result: ReadResult = { images: chosen.map(describeImage) };
		if (stop)
			result.shortfall = {
				repeated: chosen.filter(({ servedAt }) => servedAt !== undefined)
					.length,
				missing: count - chosen.length,
				reason: stop.reason,
				...(stop.url && { url: stop.url }),
			};
		const servedAt = Date.now();
		for (const image of chosen) image.servedAt = servedAt;
		imageIndex.save(index);
		return result;
	});
}
