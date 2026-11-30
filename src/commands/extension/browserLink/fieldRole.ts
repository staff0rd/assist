const INPUT_ROLES: Record<string, string> = {
	button: "button",
	submit: "button",
	reset: "button",
	image: "button",
	checkbox: "checkbox",
	radio: "radio",
	range: "slider",
	number: "spinbutton",
	search: "searchbox",
};

export function fieldRole(element: Element): string | undefined {
	if (element.tagName === "SELECT") {
		const select = element as HTMLSelectElement;
		return select.multiple || select.size > 1 ? "listbox" : "combobox";
	}
	const type = (element as HTMLInputElement).type;
	return type === "hidden" ? undefined : (INPUT_ROLES[type] ?? "textbox");
}
