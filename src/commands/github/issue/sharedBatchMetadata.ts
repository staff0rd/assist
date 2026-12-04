import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";

function metadataKey({ label, value, url }: PreviewMetadata): string {
	return [label, value, url ?? ""].join("\0");
}

export function sharedBatchMetadata(
	perIssue: PreviewMetadata[][],
): PreviewMetadata[] {
	const [first, ...rest] = perIssue;
	if (!first || rest.length === 0) return [];
	const restKeys = rest.map((items) => new Set(items.map(metadataKey)));
	return first.filter((item) =>
		restKeys.every((keys) => keys.has(metadataKey(item))),
	);
}

export function withoutShared(
	items: PreviewMetadata[],
	shared: PreviewMetadata[],
): PreviewMetadata[] {
	const sharedKeys = new Set(shared.map(metadataKey));
	return items.filter((item) => !sharedKeys.has(metadataKey(item)));
}
