import { allotTiles } from "./allotTiles";
import { orderBrowsers } from "./orderBrowsers";
import { planStackMoves } from "./planStackMoves";
import { trackBrowsers } from "./trackBrowsers";
import { trackOpened } from "./trackOpened";
import type {
	Desktop,
	Opening,
	OrderedBrowser,
	Rect,
	TilePlan,
	TrackedWindow,
} from "./types";
import { visibleBrowsers } from "./visibleBrowsers";
import { windowsBehind } from "./windowsBehind";

type BrowsersPlan = Pick<TilePlan, "moves" | "close" | "tracked"> & {
	assistTile?: Rect;
};

export function planBrowsers(
	desktop: Desktop,
	tracked: TrackedWindow[],
	opening?: Opening,
): BrowsersPlan {
	const { openedHwnd, windowsFrontToBack } = desktop;
	const ordered = orderBrowsers(visibleBrowsers(desktop), tracked, openedHwnd);
	const { holders, gaveWay, assistTile, browserTiles } = allotTiles(
		desktop,
		ordered,
		opening?.ended,
	);
	const behind = (browser: OrderedBrowser) =>
		windowsBehind(browser, tracked, windowsFrontToBack);
	return {
		assistTile,
		moves: planStackMoves({ holders, gaveWay }, browserTiles, {
			openedHwnd,
			behind,
		}),
		close: gaveWay?.closes ? gaveWay.browser.window.hwnd : undefined,
		tracked: trackOpened(
			trackBrowsers(tracked, ordered, holders),
			openedHwnd,
			gaveWay,
			opening,
		),
	};
}
