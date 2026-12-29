import type { collectionStatus } from "./collectionStatus";
import { describeFailure } from "./describeFailure";
import { describeScreenshot } from "./describeScreenshot";

/** The latest page failure and what caused an active pause, told apart when they are not the same. */
export function describeFailures({
	block,
	lastFailure,
}: ReturnType<typeof collectionStatus>): string[] {
	const lines: string[] = [];
	const paused = block?.failure?.at === lastFailure?.at;
	if (lastFailure)
		lines.push(
			describeFailure(
				lastFailure,
				`latest page failure (${paused ? "collection is paused by it" : "historical, not pausing collection"})`,
			),
		);
	if (!block) return lines;
	if (block.failure && !paused)
		lines.push(
			describeFailure(block.failure, "page failure that paused collection"),
		);
	lines.push(`pause screenshot: ${describeScreenshot(block.screenshot)}`);
	return lines;
}
