import type { WindowOwner } from "../../../extension/browserLink/types";
import { errorMessage } from "./errorMessage";
import { ownerKey } from "./ownerKey";
import type { WindowTiler } from "./tileOpenedWindow";

export function noteWindowUse(
	tiler: WindowTiler | undefined,
	owner: WindowOwner,
): void {
	void tiler
		?.used(ownerKey(owner))
		.catch((error) =>
			console.log(
				`browser link: could not note a window's use: ${errorMessage(error)}`,
			),
		);
}
