import { useMemo } from "react";
import { acceptanceSectionSlice } from "../../../../../acceptanceSectionSlice";
import type { MarkdownParts } from "../../../../../diffMarkdown/MarkdownParts";
import { unixLines } from "../../../../../unixLines";

/** The old text, leaving out its criteria when the pane shows the new ones as
 * an outline rather than text. */
export function usePreviousParts(
	previousBody: string | undefined,
	outlined: boolean,
): MarkdownParts | undefined {
	return useMemo(() => {
		if (previousBody === undefined) return undefined;
		const content = unixLines(previousBody);
		const section = outlined ? acceptanceSectionSlice(content) : null;
		if (!section) return { content };
		return {
			content: section.before.join("\n"),
			trailing: section.after.join("\n"),
		};
	}, [previousBody, outlined]);
}
