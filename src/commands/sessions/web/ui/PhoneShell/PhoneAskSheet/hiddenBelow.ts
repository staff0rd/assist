const extents = new WeakMap<Element, () => number>();

export function registerHiddenBelow(
	el: Element,
	measure: () => number,
): () => void {
	extents.set(el, measure);
	return () => {
		extents.delete(el);
	};
}

export function hiddenBelow(el: Element): number | undefined {
	return extents.get(el)?.();
}
