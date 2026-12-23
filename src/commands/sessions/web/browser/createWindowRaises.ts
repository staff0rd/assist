import type { RaiseOffer } from "../../../extension/browserLink/types";
import { errorMessage } from "./errorMessage";
import { tileOpenedWindow, type WindowTiler } from "./tileOpenedWindow";

export type RaiseMarkedWindow = (marker: string) => Promise<void>;

const markerFor = (id: string) => `assist-${id.slice(0, 8)} `;

export function createWindowRaises(
	raiseMarked?: RaiseMarkedWindow,
	tiler?: WindowTiler,
) {
	let shown: { browserId: string; windowId: number } | undefined;

	return {
		windowMayHaveClosed: (): void => tiler?.mayHaveClosed(),
		offer(browserId: string, id: string): RaiseOffer | undefined {
			if (!raiseMarked) return undefined;
			return {
				marker: markerFor(id),
				shownWindowId:
					shown?.browserId === browserId ? shown.windowId : undefined,
			};
		},
		async raise(
			browserId: string,
			id: string,
			windowId: number,
			opened = false,
		): Promise<boolean> {
			shown = { browserId, windowId };
			const startedAt = Date.now();
			try {
				if (!raiseMarked) return false;
				const marker = markerFor(id);
				const tiled =
					opened && (await tileOpenedWindow(tiler, marker, windowId));
				if (!tiled) await raiseMarked(marker);
				console.log(
					`browser link: brought window ${windowId} forward in ${Date.now() - startedAt}ms`,
				);
				return true;
			} catch (error) {
				console.log(
					`browser link: could not bring window ${windowId} forward after ${Date.now() - startedAt}ms: ${errorMessage(error)}`,
				);
				return false;
			}
		},
	};
}
