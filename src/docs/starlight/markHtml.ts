import { htmlParts } from "./htmlParts";
import { inlineToHtml } from "./inlineToHtml";
import { markProse } from "./markProse";
import { proseTokens } from "./proseTokens";

/** The new HTML with its changed words marked, or nothing when no word differs.
 * Both must have the same block tags, as `htmlShape` tells. */
export function markHtml(was: string, now: string): string | undefined {
	const before = htmlParts(was).flatMap((part) =>
		part.kind === "text" && !part.blank ? [part.nodes] : [],
	);
	let changed = false;
	const html = htmlParts(now).map((part) => {
		if (part.kind === "markup") return part.html;
		const old = part.blank ? undefined : before.shift();
		const marked =
			old && markProse(proseTokens(old, ""), proseTokens(part.nodes, ""));
		if (marked) changed = true;
		return inlineToHtml(marked ?? part.nodes);
	});
	return changed ? html.join("") : undefined;
}
