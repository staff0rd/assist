import { animateScanBadge } from "./animateScanBadge";
import { buildScanBadge } from "./buildScanBadge";
import { createScanLinger } from "./createScanLinger";
import { FADE_OUT_MS, fadeShade } from "./fadeShade";
import { showDoing } from "./showDoing";

const LINGER_MS = 4000;
const SCOPE_KEY = "__assistScanBadge";

type Badge = ReturnType<typeof buildScanBadge>;

function createScanBadge() {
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

	const linger = createScanLinger({ lingerMs: LINGER_MS, show, hide });
	return {
		begin(doing?: string, fileName?: string): () => void {
			const release = linger.begin();
			if (badge) showDoing(badge.labels, doing, fileName);
			return release;
		},
	};
}

export function showScanBadge(doing?: string, fileName?: string): () => void {
	const scope = globalThis as Record<string, unknown>;
	scope[SCOPE_KEY] ??= createScanBadge();
	return (scope[SCOPE_KEY] as ReturnType<typeof createScanBadge>).begin(
		doing,
		fileName,
	);
}
