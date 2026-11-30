import { collapseText } from "./collapseText";
import { contentText } from "./contentText";
import { NAME_FROM_CONTENT_ROLES } from "./constants";

const MAX_NAME_LENGTH = 100;
const BUTTON_INPUTS = new Set(["button", "submit", "reset"]);

function labelledBy(element: Element): string | undefined {
	const ids = element.getAttribute("aria-labelledby");
	if (!ids) return undefined;
	return ids
		.split(/\s+/)
		.map((id) => element.ownerDocument.getElementById(id))
		.map((label) => (label ? contentText(label) : ""))
		.join(" ");
}

function controlLabel(element: Element): string | undefined {
	const labels = (element as HTMLInputElement).labels;
	return labels?.length ? [...labels].map(contentText).join(" ") : undefined;
}

function buttonInputValue(element: Element): string | undefined {
	if (element.tagName !== "INPUT") return undefined;
	const input = element as HTMLInputElement;
	return BUTTON_INPUTS.has(input.type) ? input.value : undefined;
}

function nameCandidates(element: Element, role: string): (() => unknown)[] {
	return [
		() => labelledBy(element),
		() => element.getAttribute("aria-label"),
		() => controlLabel(element),
		() => (element.tagName === "IMG" ? element.getAttribute("alt") : ""),
		() => buttonInputValue(element),
		() => (NAME_FROM_CONTENT_ROLES.has(role) ? contentText(element) : ""),
		() => element.getAttribute("placeholder"),
		() => element.getAttribute("title"),
	];
}

export function accessibleName(element: Element, role: string): string {
	for (const candidate of nameCandidates(element, role)) {
		const value = candidate();
		const name =
			typeof value === "string" ? collapseText(value, MAX_NAME_LENGTH) : "";
		if (name) return name;
	}
	return "";
}
