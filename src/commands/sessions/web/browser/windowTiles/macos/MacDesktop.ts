import type { Rect } from "../types";

export type MacWindow = {
	id: number;
	pid: number;
	bundleId: string;
	/** The command line, given only for a project-switch process. */
	command?: string;
	onScreen: boolean;
	bounds: Rect;
	/** What only the Accessibility permission reveals. */
	details?: {
		title: string;
		standard: boolean;
		minimized: boolean;
		fullScreen: boolean;
	};
};

/** What `readMacDesktopJxa` prints. Screens keep AppKit's origin at the bottom left of the first one; windows are measured from its top left. */
export type MacDesktop =
	| { trusted: false; program: { name: string; path: string } }
	| {
			trusted: true;
			screens: { frame: Rect; visibleFrame: Rect }[];
			windowsFrontToBack: MacWindow[];
	  };
