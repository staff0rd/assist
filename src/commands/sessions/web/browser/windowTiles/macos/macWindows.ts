import { handBackFocus } from "../../handBackFocus";
import type {
	Desktop,
	PlacedWindow,
	Placement,
	WindowTilerParts,
} from "../types";
import type { MacDesktop } from "./MacDesktop";
import { MissingAccessibilityError } from "./MissingAccessibilityError";
import { noteTemporaryPlace } from "./noteTemporaryPlace";
import { placeMacWindowsJxa } from "./placeMacWindowsJxa";
import { readMacDesktopJxa } from "./readMacDesktopJxa";
import { runMacScript } from "./runMacScript";
import { toDesktop } from "./toDesktop";

/** Reads and places macOS windows through the Accessibility permission. */
export function macWindows(
	run: (script: string) => Promise<string> = runMacScript,
	letFirefoxRaise: () => Promise<void> = handBackFocus,
	noteTemporary: (placement: Placement) => void = noteTemporaryPlace,
): Pick<WindowTilerParts, "readDesktop" | "placeWindows"> {
	return {
		async readDesktop(markedTitle): Promise<Desktop> {
			// why: on macOS Firefox adds nothing after the marker while a page has no title, and trims the space that ends it
			const openedMarker = markedTitle?.trim();
			const read = JSON.parse(
				await run(readMacDesktopJxa(openedMarker)),
			) as MacDesktop;
			if (!read.trusted) throw new MissingAccessibilityError(read.program);
			return toDesktop(read, openedMarker);
		},
		async placeWindows(placement): Promise<PlacedWindow[]> {
			const { moves, restores, raise, close } = placement;
			noteTemporary(placement);
			const placed: PlacedWindow[] =
				moves.length || restores.length || close
					? JSON.parse(await run(placeMacWindowsJxa(placement)))
					: [];
			if (raise) await letFirefoxRaise();
			return placed;
		},
	};
}
