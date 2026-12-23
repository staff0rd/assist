import type {
	RaiseOffer,
	WindowOwner,
} from "../../../extension/browserLink/types";
import { errorMessage } from "./errorMessage";
import { noteWindowUse } from "./noteWindowUse";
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
		usedBy: (owner: WindowOwner): void => noteWindowUse(tiler, owner),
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
			openedFor?: WindowOwner,
		): Promise<boolean> {
			shown = { browserId, windowId };
			const startedAt = Date.now();
			try {
				if (!raiseMarked) return false;
				const marker = markerFor(id);
				const tiled =
					openedFor !== undefined &&
					(await tileOpenedWindow(tiler, {
						marker,
						windowId,
						owner: openedFor,
					}));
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
