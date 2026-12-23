import type { TranscriptEcho } from "./TranscriptEcho";
import type { TranscriptMessage } from "./TranscriptMessage";

/* why: a closed preview delivers nothing for its echo to replace, so it gets
 * a row of its own where the close happened. */
export function takeClosedRows(
	closed: TranscriptEcho[],
	before?: string,
): TranscriptMessage[] {
	const later = before
		? closed.findIndex((echo) => echo.at > before)
		: closed.length;
	return closed
		.splice(0, later === -1 ? closed.length : later)
		.flatMap((echo) =>
			echo.closed ? [{ role: "closed", ...echo.closed }] : [],
		);
}
