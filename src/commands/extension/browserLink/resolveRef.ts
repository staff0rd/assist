import type { RefMap } from "./createRefMap";

export function resolveRef(refs: RefMap, ref: string): Element {
	const element = refs.element(ref);
	if (!element)
		throw new Error(
			`${ref} is not on the page any more; re-run \`assist browser read\` for fresh refs`,
		);
	return element;
}
