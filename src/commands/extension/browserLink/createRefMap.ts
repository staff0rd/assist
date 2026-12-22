import { pageRefLabel } from "./pageRefLabel";

export type RefMap = {
	refFor: (element: Element) => string;
	element: (ref: string) => Element | undefined;
};

export function createRefMap(label = ""): RefMap {
	let next = 1;
	const prefix = label ? `ref_${label}_` : "ref_";
	const refs = new WeakMap<Element, string>();
	const elements = new Map<string, Element>();
	return {
		refFor(element) {
			const known = refs.get(element);
			if (known) return known;
			const ref = `${prefix}${next++}`;
			refs.set(element, ref);
			elements.set(ref, element);
			return ref;
		},
		element(ref) {
			const element = elements.get(ref);
			return element?.isConnected ? element : undefined;
		},
	};
}

export const pageRefs = createRefMap(pageRefLabel);
