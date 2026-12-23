import { isSameRect } from "./isSameRect";
import type { OrderedBrowser, Placement, Rect } from "./types";

export function planMoves(
	tiled: OrderedBrowser[],
	tiles: Rect[],
): Placement["moves"] {
	return tiled.flatMap(({ window, entry }, index) => {
		const to = tiles[index];
		if (!to) return [];
		const isThere =
			!window.maximized &&
			isSameRect(entry.placedFrame ?? window.visibleFrame, to);
		return isThere ? [] : [{ hwnd: window.hwnd, to }];
	});
}
