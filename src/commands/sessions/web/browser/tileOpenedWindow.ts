import type { WindowOwner } from "../../../extension/browserLink/types";
import { errorMessage } from "./errorMessage";
import { ownerKey } from "./ownerKey";
import { MissingAccessibilityError } from "./windowTiles/macos/MissingAccessibilityError";

export type WindowTiler = {
	opened: (marker: string, owner: string) => Promise<void>;
	used: (owner: string) => Promise<void>;
	/** Shows the owner's window beside assist, where assist would hide it. */
	makeRoom: (owner?: string) => Promise<void>;
	mayHaveClosed: () => void;
};

export async function tileOpenedWindow(
	tiler: WindowTiler | undefined,
	{
		marker,
		windowId,
		owner,
	}: { marker: string; windowId: number; owner: WindowOwner },
): Promise<{ tiled: boolean; notice?: string }> {
	if (!tiler) return { tiled: false };
	try {
		await tiler.opened(marker, ownerKey(owner));
		return { tiled: true };
	} catch (error) {
		console.log(
			`browser link: could not tile window ${windowId}: ${errorMessage(error)}`,
		);
		return {
			tiled: false,
			notice:
				error instanceof MissingAccessibilityError ? error.message : undefined,
		};
	}
}
