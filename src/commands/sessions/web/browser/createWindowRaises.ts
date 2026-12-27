import type {
	RaiseOffer,
	WindowOwner,
} from "../../../extension/browserLink/types";
import { bringForward } from "./bringForward";
import { createWindowNotices } from "./createWindowNotices";
import { makeRoomForPrompt } from "./makeRoomForPrompt";
import { noteWindowUse } from "./noteWindowUse";
import { prepareToOpen } from "./prepareToOpen";
import type { WindowTiler } from "./tileOpenedWindow";

export type RaiseMarkedWindow = (marker: string) => Promise<void>;

const markerFor = (id: string) => `assist-${id.slice(0, 8)} `;

export function createWindowRaises(
	raiseMarked?: RaiseMarkedWindow,
	tiler?: WindowTiler,
) {
	const notices = createWindowNotices();
	let shown: { browserId: string; windowId: number } | undefined;

	return {
		windowMayHaveClosed: (): void => tiler?.mayHaveClosed(),
		usedBy: (owner: WindowOwner): void => noteWindowUse(tiler, owner),
		promptShown: (owner: WindowOwner | undefined): void =>
			makeRoomForPrompt(tiler, owner),
		offer(browserId: string, id: string): RaiseOffer | undefined {
			if (!raiseMarked) return undefined;
			return {
				marker: markerFor(id),
				shownWindowId:
					shown?.browserId === browserId ? shown.windowId : undefined,
			};
		},
		takeNotice: notices.take,
		opening: (id: string): Promise<boolean> =>
			prepareToOpen(raiseMarked && (() => raiseMarked(markerFor(id)))),
		async raise(
			browserId: string,
			id: string,
			windowId: number,
			openedFor?: WindowOwner,
		): Promise<boolean> {
			shown = { browserId, windowId };
			if (!raiseMarked) return false;
			const marker = markerFor(id);
			return bringForward(
				() => raiseMarked(marker),
				tiler,
				{ marker, windowId, openedFor },
				(notice) => notices.add(id, notice),
			);
		},
	};
}
