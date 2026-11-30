import { collapseText } from "./collapseText";
import { fieldValue } from "./fieldValue";

const MAX_VALUE_LENGTH = 100;
const VALUE_ROLES = new Set([
	"textbox",
	"searchbox",
	"combobox",
	"spinbutton",
	"slider",
]);

function isChecked(element: Element): boolean {
	return (
		(element as HTMLInputElement).checked === true ||
		element.getAttribute("aria-checked") === "true"
	);
}

function headingLevel(element: Element): string {
	return element.getAttribute("aria-level") ?? element.tagName.slice(1);
}

export function elementStates(element: Element, role: string): string[] {
	const states: string[] = [];
	if (role === "heading") states.push(`level=${headingLevel(element)}`);
	const href = element.getAttribute("href");
	if (role === "link" && href)
		states.push(`href=${JSON.stringify(collapseText(href, MAX_VALUE_LENGTH))}`);
	if (VALUE_ROLES.has(role)) {
		const value = collapseText(fieldValue(element) ?? "", MAX_VALUE_LENGTH);
		if (value) states.push(`value=${JSON.stringify(value)}`);
	}
	if (isChecked(element)) states.push("checked");
	const selected = (element as HTMLOptionElement).selected === true;
	if (selected || element.getAttribute("aria-selected") === "true")
		states.push("selected");
	const expanded = element.getAttribute("aria-expanded");
	if (expanded) states.push(expanded === "true" ? "expanded" : "collapsed");
	if (
		element.matches(":disabled") ||
		element.getAttribute("aria-disabled") === "true"
	)
		states.push("disabled");
	return states;
}
