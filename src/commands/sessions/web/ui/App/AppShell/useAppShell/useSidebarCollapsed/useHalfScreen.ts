import { useSyncExternalStore } from "react";

const HALF_SCREEN_MAX_SHARE = 0.6;

function subscribe(listener: () => void) {
	window.addEventListener("resize", listener);
	return () => window.removeEventListener("resize", listener);
}

function isHalfScreen(): boolean {
	// WKWebView, which hosts the macOS webview window, reports outerWidth as 0
	const windowWidth = window.outerWidth || window.innerWidth;
	return windowWidth <= window.screen.width * HALF_SCREEN_MAX_SHARE;
}

const serverSnapshot = () => false;

export function useHalfScreen(): boolean {
	return useSyncExternalStore(subscribe, isHalfScreen, serverSnapshot);
}
