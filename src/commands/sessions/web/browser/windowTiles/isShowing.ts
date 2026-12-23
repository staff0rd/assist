import type { DesktopWindow } from "./types";

export const isShowing = (window: DesktopWindow) =>
	!window.minimized && !window.onOtherVirtualDesktop && !window.overlay;
