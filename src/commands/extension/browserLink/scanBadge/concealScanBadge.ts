import { SCAN_BADGE_TAG } from "./buildScanBadge";

export function concealScanBadge(concealed: boolean): void {
	const host = document.querySelector<HTMLElement>(SCAN_BADGE_TAG);
	host?.style.setProperty("display", concealed ? "none" : "block", "important");
}
