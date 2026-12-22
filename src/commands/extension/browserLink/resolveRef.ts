import { staleRefError } from "./staleRefError";
import type { RefMap } from "./createRefMap";

export function resolveRef(refs: RefMap, ref: string): Element {
	const element = refs.element(ref);
	if (!element) throw new Error(staleRefError(ref));
	return element;
}
