import { docsView } from "./docsView";
import { keepReadingPlace } from "./keepReadingPlace";

export function viewSwitch(doc: Document, content: Element): HTMLElement {
	const group = doc.createElement("div");
	group.className = "assist-diff-view";
	group.role = "group";
	group.ariaLabel = "View";
	const buttons = [
		{ text: "Changes", isResult: false },
		{ text: "Result", isResult: true },
	].map(({ text, isResult }) => {
		const button = doc.createElement("button");
		button.type = "button";
		button.textContent = text;
		button.addEventListener("click", () => {
			keepReadingPlace(content, () => docsView.setResult(doc, isResult));
			refresh();
		});
		return { button, isResult };
	});
	const refresh = () => {
		for (const { button, isResult } of buttons)
			button.ariaPressed = String(docsView.isResult(doc) === isResult);
	};
	refresh();
	group.append(...buttons.map(({ button }) => button));
	return group;
}
