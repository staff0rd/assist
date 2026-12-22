import { LABEL_FADE_MS } from "./buildScanBadge";

export function showDoing(labels: HTMLElement, doing?: string): void {
	const current = labels.querySelector(".shown");
	if ((current?.textContent ?? "") === (doing ?? "")) return;
	if (current && document.hidden) current.remove();
	else if (current) {
		current.classList.remove("shown");
		setTimeout(() => current.remove(), LABEL_FADE_MS);
	}
	if (!doing) return;
	const label = document.createElement("div");
	label.className = "doing";
	label.textContent = doing;
	if (document.hidden) label.classList.add("shown");
	labels.append(label);
	// why: a newly attached label needs its starting opacity computed, or the fade-in is skipped
	void getComputedStyle(label).opacity;
	label.classList.add("shown");
}
