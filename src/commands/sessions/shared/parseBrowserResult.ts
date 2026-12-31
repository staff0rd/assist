import type { BrowserResult } from "./BrowserResult";
import { withoutOpenPreviewsNote } from "./openPreviewsNote";

/** The parts of a delivered browser command's message; undefined for any other message. */
export function parseBrowserResult(text: string): BrowserResult | undefined {
	const match =
		/^`(assist browser[^`]*)` finished with exit code (\d+):(?:\n|$)/.exec(
			text,
		);
	if (!match) return undefined;
	return {
		command: match[1],
		exitCode: Number(match[2]),
		output: withoutOpenPreviewsNote(text.slice(match[0].length)).trim(),
	};
}
