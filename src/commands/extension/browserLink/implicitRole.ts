import { fieldRole } from "./fieldRole";

const TAG_ROLES: Record<string, string> = {
	BUTTON: "button",
	SUMMARY: "button",
	TEXTAREA: "textbox",
	IMG: "img",
	IFRAME: "iframe",
	NAV: "navigation",
	MAIN: "main",
	HEADER: "banner",
	FOOTER: "contentinfo",
	ASIDE: "complementary",
	FORM: "form",
	UL: "list",
	OL: "list",
	LI: "listitem",
	TABLE: "table",
	TR: "row",
	TD: "cell",
	TH: "columnheader",
	DIALOG: "dialog",
	OPTION: "option",
	DETAILS: "group",
	FIELDSET: "group",
	ARTICLE: "article",
	PROGRESS: "progressbar",
	H1: "heading",
	H2: "heading",
	H3: "heading",
	H4: "heading",
	H5: "heading",
	H6: "heading",
};

export function implicitRole(element: Element): string | undefined {
	const tag = element.tagName;
	if (tag === "A" || tag === "AREA")
		return element.hasAttribute("href") ? "link" : undefined;
	if (tag === "INPUT" || tag === "SELECT") return fieldRole(element);
	if (tag === "IMG" && element.getAttribute("alt") === "") return undefined;
	if (tag === "SECTION")
		return element.hasAttribute("aria-label") ? "region" : undefined;
	if (element.getAttribute("contenteditable") === "true") return "textbox";
	return TAG_ROLES[tag];
}
