import { applyTilesPs1 } from "./applyTilesPs1";
import { createWindowTiler } from "./createWindowTiler";
import { endedOwners } from "./endedOwners";
import { readDesktopPs1 } from "./readDesktopPs1";
import { runWindowScript } from "./runWindowScript";
import { trackedFile } from "./trackedFile";
import type { Desktop, PlacedWindow } from "./types";

export const windowsTiler = createWindowTiler({
	readDesktop: async (openedMarker) =>
		JSON.parse(await runWindowScript(readDesktopPs1(openedMarker))) as Desktop,
	placeWindows: async (placement) => {
		const output = await runWindowScript(applyTilesPs1(placement));
		return output
			.split(/\r?\n/)
			.filter(Boolean)
			.map((line) => JSON.parse(line) as PlacedWindow);
	},
	endedOwners,
	tracked: trackedFile,
});
