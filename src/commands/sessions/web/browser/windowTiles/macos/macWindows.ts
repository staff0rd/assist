import { handBackFocus } from "../../handBackFocus";
import type { Desktop, PlacedWindow, WindowTilerParts } from "../types";
import type { MacDesktop } from "./MacDesktop";
import { MissingAccessibilityError } from "./MissingAccessibilityError";
import { placeMacWindowsJxa } from "./placeMacWindowsJxa";
import { readMacDesktopJxa } from "./readMacDesktopJxa";
import { runMacScript } from "./runMacScript";
import { toDesktop } from "./toDesktop";

const NOWHERE = { x: 0, y: 0, width: 0, height: 0 };

/** Reads and places macOS windows through the Accessibility permission. */
export function macWindows(
	run: (script: string) => Promise<string> = runMacScript,
	letFirefoxRaise: () => Promise<void> = handBackFocus,
): Pick<WindowTilerParts, "readDesktop" | "placeWindows"> {
	return {
		async readDesktop(openedMarker): Promise<Desktop> {
			const read = JSON.parse(
				await run(readMacDesktopJxa(openedMarker)),
			) as MacDesktop;
			if (!read.trusted) throw new MissingAccessibilityError(read.program);
			return toDesktop(read, openedMarker);
		},
		async placeWindows(placement): Promise<PlacedWindow[]> {
			const { moves, restores, raise, close } = placement;
			const placed: PlacedWindow[] =
				moves.length || restores.length
					? JSON.parse(await run(placeMacWindowsJxa(placement)))
					: [];
			if (raise) await letFirefoxRaise();
			if (!close) return placed;
			// why: windows can't be closed here yet, so the ended session's window stays tracked
			return [...placed, { hwnd: close, visibleFrame: NOWHERE, ok: false }];
		},
	};
}
