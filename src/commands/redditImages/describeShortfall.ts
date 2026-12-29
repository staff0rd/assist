import { describeFailure } from "./describeFailure";
import type { ReadResult } from "./types";

const headings = {
	cached: "no collection needed",
	completed: "feed check succeeded",
	limited: "collection stopped at a limit",
	failed: "collection failed",
	paused: "collection is paused",
};

export function describeShortfall(
	{ images, collection }: ReadResult,
	{
		repeated,
		missing,
		reason,
		url,
		failure,
	}: NonNullable<ReadResult["shortfall"]>,
): string {
	const counts = [
		`${images.length - repeated} of ${images.length + missing} images are new`,
		repeated && `${repeated} returned before`,
		missing && `${missing} missing`,
	].filter(Boolean);
	const lines = [
		`${headings[collection.outcome]}: ${counts.join(", ")}: ${reason}${url ? ` (${url})` : ""}`,
	];
	if (failure) lines.push(describeFailure(failure));
	else if (collection.nextAction)
		lines.push(`next action: ${collection.nextAction}`);
	return lines.join("\n");
}
