import { deletedElement } from "./deletedElement";
import type { InlineToken } from "./inlineTokens";
import { isolateToken } from "./isolateToken";
import { sharedFormats } from "./sharedFormats";

/** Puts removed tokens back ahead of the token at `index`, or after the last
 * one, outside any formatting they did not have. */
export function insertDeleted(
	removed: InlineToken[],
	tokens: InlineToken[],
	index: number,
	inserted: HTMLElement | undefined,
): void {
	if (removed.every((token) => token.blank)) return;
	const atEnd = index >= tokens.length;
	const token = tokens[atEnd ? tokens.length - 1 : index];
	let place: ChildNode = inserted ?? (atEnd ? token.node : isolateToken(token));
	let depth = token.path.length;
	const shared = sharedFormats(removed[0].path, token.path);
	while (
		depth > shared &&
		!(atEnd ? place.nextSibling : place.previousSibling)
	) {
		depth -= 1;
		place = token.path[depth];
	}
	const del = deletedElement(removed, token.path.slice(0, depth));
	if (atEnd) place.after(del);
	else place.before(del);
}
