export function isFileInput(element: Element): element is HTMLInputElement {
	return (
		element.localName === "input" &&
		(element as HTMLInputElement).type === "file"
	);
}

export function fileInputsIn(root: ParentNode): HTMLInputElement[] {
	return [...root.querySelectorAll("*")].flatMap((element) => {
		if (isFileInput(element)) return [element];
		return element.shadowRoot ? fileInputsIn(element.shadowRoot) : [];
	});
}
