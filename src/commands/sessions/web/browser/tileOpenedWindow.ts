import type { WindowOwner } from "../../../extension/browserLink/types";
import { errorMessage } from "./errorMessage";
import { ownerKey } from "./ownerKey";

export type WindowTiler = {
	opened: (marker: string, owner: string) => Promise<void>;
	used: (owner: string) => Promise<void>;
	mayHaveClosed: () => void;
};

export async function tileOpenedWindow(
	tiler: WindowTiler | undefined,
	{
		marker,
		windowId,
		owner,
	}: { marker: string; windowId: number; owner: WindowOwner },
): Promise<boolean> {
	if (!tiler) return false;
	try {
		await tiler.opened(marker, ownerKey(owner));
		return true;
	} catch (error) {
		console.log(
			`browser link: could not tile window ${windowId}: ${errorMessage(error)}`,
		);
		return false;
	}
}
