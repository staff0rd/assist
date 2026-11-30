import { implicitRole } from "./implicitRole";

export function elementRole(element: Element): string | undefined {
	const explicit = element.getAttribute("role")?.trim().split(/\s+/)[0];
	if (explicit === "presentation" || explicit === "none") return undefined;
	if (explicit) return explicit;
	const role = implicitRole(element);
	if (role) return role;
	const tabIndex = element.getAttribute("tabindex");
	return tabIndex !== null && Number(tabIndex) >= 0 ? "focusable" : undefined;
}
