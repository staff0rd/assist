export function fieldValue(element: Element): string | undefined {
	if (element.tagName === "SELECT")
		return [...(element as HTMLSelectElement).selectedOptions]
			.map((option) => option.text)
			.join(", ");
	if (element.tagName === "INPUT") {
		const input = element as HTMLInputElement;
		return input.type === "password" && input.value ? "••••" : input.value;
	}
	if (element.tagName === "TEXTAREA")
		return (element as HTMLTextAreaElement).value;
	return element.getAttribute("aria-valuenow") ?? element.textContent ?? "";
}
