import type { Collection } from "./describeCollection";
import type { StoredImage } from "./imageIndex";
import type { ShownFailure } from "./showFailure";

export type ImageSize = {
	extension: "jpg" | "png" | "webp";
	width: number;
	height: number;
};

export type ReadImage = Omit<StoredImage, "file" | "sha256" | "servedAt"> & {
	path: string;
};

export type ReadResult = {
	images: ReadImage[];
	/** How collection ended, whatever `images` holds. */
	collection: Collection;
	/** Why some images are not new: `repeated` ones come last in `images`, `missing` ones are not there at all. */
	shortfall?: {
		repeated: number;
		missing: number;
		reason: string;
		url?: string;
		failure?: ShownFailure;
	};
};
