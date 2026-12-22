import type { RefMap } from "./createRefMap";
import { embeddedFrame } from "./embeddedFrame";
import { resolveRef } from "./resolveRef";
import type { PageRead } from "./types";

export function iframeAtRef(refs: RefMap, ref: string): PageRead {
	const element = resolveRef(refs, ref);
	if (element.localName !== "iframe")
		throw new Error(
			`${ref} is not an iframe; --frame takes the ref of an iframe`,
		);
	const frame = embeddedFrame(refs, element, {
		listed: true,
		line: 0,
		depth: 0,
		childDepth: 0,
	});
	if (!frame) throw new Error(`${ref} has no embedded page to read`);
	return { lines: [], dropped: 0, frames: [frame] };
}
