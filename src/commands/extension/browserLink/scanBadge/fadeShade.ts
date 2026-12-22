export const FADE_OUT_MS = 600;
const FADE_IN_MS = 200;

export function fadeShade(host: HTMLElement, shown: boolean): void {
	// why: a newly attached host needs its starting opacity computed, or the fade-in is skipped
	void getComputedStyle(host).opacity;
	const ms = shown ? FADE_IN_MS : FADE_OUT_MS;
	// why: a background tab does not run the fade, so it would play when the tab appears
	const transition = shown && document.hidden ? "none" : `opacity ${ms}ms ease`;
	host.style.setProperty("transition", transition, "important");
	host.style.setProperty("opacity", shown ? "1" : "0", "important");
}
