import { loadJson, saveJson } from "../../../../../../shared/loadJson";
import type { Placement, Rect } from "../types";

const TEMPORARY_FILE = "assist-window-temporary.json";

type TemporaryPlace = Rect & { windowNumber: number };

const temporaryPlaceFile = {
	load: () => loadJson<Partial<TemporaryPlace>>(TEMPORARY_FILE),
	save: (place: Partial<TemporaryPlace>) => saveJson(TEMPORARY_FILE, place),
};

/** Tells project-switch which size of the assist window it should not save as the user's. */
export function noteTemporaryPlace(
	{ moves, restores }: Placement,
	file = temporaryPlaceFile,
): void {
	const move = moves.find(({ temporary }) => temporary);
	if (move) return file.save({ windowNumber: Number(move.hwnd), ...move.to });
	const { windowNumber } = file.load();
	if (restores.some(({ hwnd }) => Number(hwnd) === windowNumber)) file.save({});
}
