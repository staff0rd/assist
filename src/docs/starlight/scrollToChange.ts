import { isRendered } from "./isRendered";
import { placeOfHidden } from "./placeOfHidden";

export function scrollToChange(change: Element[]): void {
	const target = change.find(isRendered);
	if (target) {
		target.scrollIntoView({ behavior: "smooth", block: "center" });
		return;
	}
	const last = change[change.length - 1];
	const view = last.ownerDocument.defaultView;
	const place = placeOfHidden(last);
	if (view && place !== undefined)
		view.scrollBy({ top: place - view.innerHeight / 2, behavior: "smooth" });
}
