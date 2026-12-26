import type { WindowOwner } from "../../../extension/browserLink/types";
import { errorMessage } from "./errorMessage";
import { tileOpenedWindow, type WindowTiler } from "./tileOpenedWindow";

/** Tiles a window that has just opened, or else raises it, and logs how that went. */
export async function bringForward(
	raise: () => Promise<void>,
	tiler: WindowTiler | undefined,
	{
		marker,
		windowId,
		openedFor,
	}: { marker: string; windowId: number; openedFor?: WindowOwner },
	onNotice: (notice: string) => void,
): Promise<boolean> {
	const startedAt = Date.now();
	try {
		const { tiled, notice } = openedFor
			? await tileOpenedWindow(tiler, { marker, windowId, owner: openedFor })
			: { tiled: false };
		if (notice) onNotice(notice);
		if (!tiled) await raise();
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
}
