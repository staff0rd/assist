import { openPreviewLine, toOpenPreviewSummary } from "./openPreviewLine";
import type { PrPreview } from "./SessionInfoBase";

const heading = "Previews still open in this session:";

export const noOtherPreviewsOpen =
	"No other previews are open in this session.";

const trailingNote = new RegExp(
	`\\n\\n(?:${noOtherPreviewsOpen.replace(".", String.raw`\.`)}|${heading}(?:\\n- .*)+)\\s*$`,
);

/** Tells the agent which previews are still open; undefined when none are. */
export function openPreviewsNote(previews: PrPreview[]): string | undefined {
	if (previews.length === 0) return undefined;
	return [
		heading,
		...previews.map((p) => openPreviewLine(toOpenPreviewSummary(p))),
	].join("\n");
}

/** A delivered result without the open previews listed at its end. */
export const withoutOpenPreviewsNote = (text: string): string =>
	text.replace(trailingNote, "");
