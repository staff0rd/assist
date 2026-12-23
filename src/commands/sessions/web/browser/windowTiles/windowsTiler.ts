import { loadJson, saveJson } from "../../../../../shared/loadJson";
import { applyTilesPs1 } from "./applyTilesPs1";
import { createWindowTiler } from "./createWindowTiler";
import { endedOwners } from "./endedOwners";
import { readDesktopPs1 } from "./readDesktopPs1";
import { runWindowScript } from "./runWindowScript";
import type { Desktop, PlacedWindow, TrackedWindow } from "./types";

const TRACKED_FILE = "browser-tiles.json";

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
	tracked: {
		load: () =>
			loadJson<{ windows?: TrackedWindow[] }>(TRACKED_FILE).windows ?? [],
		save: (windows) => saveJson(TRACKED_FILE, { windows }),
	},
});
