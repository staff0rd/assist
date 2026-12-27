import type { WindowOwner } from "../../../extension/browserLink/types";
import { errorMessage } from "./errorMessage";
import { ownerKey } from "./ownerKey";
import type { WindowTiler } from "./tileOpenedWindow";

/** `owner` is missing when the command named its browser. */
export function makeRoomForPrompt(
	tiler: WindowTiler | undefined,
	owner: WindowOwner | undefined,
): void {
	void tiler
		?.makeRoom(owner && ownerKey(owner))
		.catch((error) =>
			console.log(
				`browser link: could not make room for a prompt: ${errorMessage(error)}`,
			),
		);
}
