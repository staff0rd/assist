import {
	fetchLatestSignedExtension,
	type LatestSignedExtension,
} from "../../../extension/fetchLatestSignedExtension";

const CACHE_MS = 60_000;

let cached: {
	at: number;
	value: Promise<LatestSignedExtension | undefined>;
} = {
	at: Number.NEGATIVE_INFINITY,
	value: Promise.resolve(undefined),
};

export function latestSignedExtension(
	now = Date.now(),
): Promise<LatestSignedExtension | undefined> {
	if (now - cached.at < CACHE_MS) return cached.value;
	cached = {
		at: now,
		value: fetchLatestSignedExtension().catch(() => undefined),
	};
	return cached.value;
}
