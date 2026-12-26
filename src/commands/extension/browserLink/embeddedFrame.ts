import type { RefMap } from "./createRefMap";
import { elementLine } from "./elementLine";
import { elementRole } from "./elementRole";
import { embeddedFrameId } from "./embeddedFrameId";
import type { EmbeddedFrame } from "./types";

export function embeddedFrame(
	refs: RefMap,
	element: Element,
	place: Pick<EmbeddedFrame, "listed" | "line" | "depth" | "childDepth">,
): EmbeddedFrame | undefined {
	if (element.localName !== "iframe") return undefined;
	const frameId = embeddedFrameId(element);
	if (frameId === undefined) return undefined;
	return {
		frameId,
		src: (element as HTMLIFrameElement).src,
		ref: refs.refFor(element),
		iframe: elementLine(refs, element, elementRole(element) ?? "iframe"),
		...place,
	};
}
