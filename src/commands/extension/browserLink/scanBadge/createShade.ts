import { animateScanBadge } from "./animateScanBadge";
import { buildScanBadge } from "./buildScanBadge";
import { FADE_OUT_MS, fadeShade } from "./fadeShade";

type Badge = ReturnType<typeof buildScanBadge>;

export function createShade() {
	let badge: Badge | undefined;
	let stopAnimating: (() => void) | undefined;
	let removeTimer: ReturnType<typeof setTimeout> | undefined;

	function stop(): void {
		stopAnimating?.();
		badge?.host.remove();
		badge = undefined;
	}

	function show(): void {
		clearTimeout(removeTimer);
		removeTimer = undefined;
		if (badge) {
			if (!badge.host.isConnected) document.documentElement.append(badge.host);
			fadeShade(badge.host, true);
			return;
		}
		badge = buildScanBadge();
		document.documentElement.append(badge.host);
		fadeShade(badge.host, true);
		stopAnimating = animateScanBadge(badge);
	}

	function hide(): void {
		if (badge) fadeShade(badge.host, false);
		removeTimer = setTimeout(stop, FADE_OUT_MS);
	}

	return { show, hide, badge: () => badge };
}
