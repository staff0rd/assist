import { LABEL_FADE_MS } from "./buildScanBadge";

function showFileName(label: Element, fileName?: string): void {
	const current = label.querySelector("small");
	if (!fileName) return current?.remove();
	const line = current ?? document.createElement("small");
	line.textContent = fileName;
	if (!current) label.append(line);
}

export function showDoing(
	labels: HTMLElement,
	doing?: string,
	fileName?: string,
): void {
	const current = labels.querySelector(".shown");
	if ((current?.firstChild?.textContent ?? "") === (doing ?? "")) {
		if (current) showFileName(current, fileName);
		return;
	}
	if (current && document.hidden) current.remove();
	else if (current) {
		current.classList.remove("shown");
		setTimeout(() => current.remove(), LABEL_FADE_MS);
	}
	if (!doing) return;
	const label = document.createElement("div");
	label.className = "doing";
	label.textContent = doing;
	showFileName(label, fileName);
	if (document.hidden) label.classList.add("shown");
	labels.append(label);
	// why: a newly attached label needs its starting opacity computed, or the fade-in is skipped
	void getComputedStyle(label).opacity;
	label.classList.add("shown");
}
