export function childNodesOf(element: Element): Node[] {
	if (element.localName === "slot") {
		const assigned = (element as HTMLSlotElement).assignedNodes();
		if (assigned.length) return assigned;
	}
	return [...(element.shadowRoot ?? element).childNodes];
}
