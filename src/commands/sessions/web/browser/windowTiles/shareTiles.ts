import type { OrderedBrowser } from "./types";

export type SharedTiles = {
	holders: OrderedBrowser[];
	/** The window whose tile the opened one took. */
	gaveWay?: { browser: OrderedBrowser; closes: boolean };
};

const leastRecentlyUsed = (browsers: OrderedBrowser[]) =>
	browsers.reduce<OrderedBrowser | undefined>(
		(oldest, browser) =>
			!oldest || (browser.entry.usedAt ?? 0) < (oldest.entry.usedAt ?? 0)
				? browser
				: oldest,
		undefined,
	);

/** Decides who holds a tile, giving an opened window another's when they run out. */
export function shareTiles(
	ordered: OrderedBrowser[],
	openedHwnd: string | null,
	tiles: { all: number; beforeReuse: number },
	ended = new Set<string>(),
): SharedTiles {
	const position = ordered.findIndex(
		({ window }) => window.hwnd === openedHwnd,
	);
	const opened = ordered[position];
	const hasTile =
		opened?.entry.placedFrame !== undefined && position < tiles.all;
	if (!opened || hasTile) return { holders: ordered };

	const others = ordered.filter((browser) => browser !== opened);
	if (others.length < tiles.beforeReuse) return { holders: ordered };

	const agents = others.slice(0, tiles.all).filter(({ entry }) => entry.agent);
	const oldestEnded = leastRecentlyUsed(
		agents.filter(({ entry }) => ended.has(entry.owner ?? "")),
	);
	if (!oldestEnded && others.length < tiles.all) return { holders: ordered };

	const browser = oldestEnded ?? leastRecentlyUsed(agents);
	if (!browser) return { holders: others };
	return {
		holders: others.map((other) => (other === browser ? opened : other)),
		gaveWay: { browser, closes: browser === oldestEnded },
	};
}
