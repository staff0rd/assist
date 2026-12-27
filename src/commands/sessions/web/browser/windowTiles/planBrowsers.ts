import { allotTiles } from "./allotTiles";
import { orderBrowsers } from "./orderBrowsers";
import { planStackMoves } from "./planStackMoves";
import { trackBrowsers } from "./trackBrowsers";
import { trackOpened } from "./trackOpened";
import type {
	Desktop,
	DesktopWindow,
	Opening,
	OrderedBrowser,
	Rect,
	TilePlan,
	TrackedWindow,
} from "./types";
import { windowsBehind } from "./windowsBehind";

type BrowsersPlan = Pick<TilePlan, "moves" | "close" | "tracked"> & {
	assistTile?: Rect;
};

export function planBrowsers(
	desktop: Desktop,
	browsers: DesktopWindow[],
	tracked: TrackedWindow[],
	opening?: Opening,
): BrowsersPlan {
	const { openedHwnd, windowsFrontToBack } = desktop;
	const ordered = orderBrowsers(browsers, tracked, openedHwnd);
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
