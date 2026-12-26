import { loadJson, saveJson } from "../../../../../shared/loadJson";
import type { TrackedWindow, WindowTilerParts } from "./types";

const TRACKED_FILE = "browser-tiles.json";

export const trackedFile: WindowTilerParts["tracked"] = {
	load: () =>
		loadJson<{ windows?: TrackedWindow[] }>(TRACKED_FILE).windows ?? [],
	save: (windows) => saveJson(TRACKED_FILE, { windows }),
};
