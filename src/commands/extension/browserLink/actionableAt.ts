import type { RefMap } from "./createRefMap";
import { resolveRef } from "./resolveRef";

export function actionableAt(refs: RefMap, ref: string): Element {
	const element = resolveRef(refs, ref);
	if (element.localName === "iframe")
		throw new Error(
			`${ref} is an iframe, which actions cannot reach into; run \`assist browser read --frame ${ref}\` and act on the refs it prints`,
		);
	return element;
}
