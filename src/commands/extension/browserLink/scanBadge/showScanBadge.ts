import { buildScanBadge } from "./buildScanBadge";
import { createScanLinger } from "./createScanLinger";
import { FADE_OUT_MS, fadeShade } from "./fadeShade";
import { STILL_FRAME, scanBadgeMotion } from "./scanBadgeMotion";
import { paintScanBadge } from "./paintScanBadge";
import { prefersStill } from "./prefersStill";

const LINGER_MS = 4000;
const SCOPE_KEY = "__assistScanBadge";

type Badge = ReturnType<typeof buildScanBadge>;

function createScanBadge() {
	let badge: Badge | undefined;
	let frameId = 0;
	let removeTimer: ReturnType<typeof setTimeout> | undefined;
	let startedAt = 0;

	function animate(now: number): void {
		if (!badge) return;
		paintScanBadge(badge, scanBadgeMotion((now - startedAt) / 1000));
		frameId = requestAnimationFrame(animate);
	}

	function stop(): void {
		cancelAnimationFrame(frameId);
		frameId = 0;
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
		if (prefersStill()) {
			paintScanBadge(badge, STILL_FRAME);
			return;
		}
		startedAt = performance.now();
		frameId = requestAnimationFrame(animate);
	}

	function hide(): void {
		if (badge) fadeShade(badge.host, false);
		removeTimer = setTimeout(stop, FADE_OUT_MS);
	}

	return createScanLinger({ lingerMs: LINGER_MS, show, hide });
}

export function showScanBadge(): () => void {
	const scope = globalThis as Record<string, unknown>;
	scope[SCOPE_KEY] ??= createScanBadge();
	return (scope[SCOPE_KEY] as ReturnType<typeof createScanBadge>).begin();
}
