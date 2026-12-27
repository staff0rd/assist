import { carryOut } from "./carryOut";
import { planRoom } from "./planRoom";
import type { WindowTilerParts } from "./types";

/** Puts assist back on its half so that the owner's window shows beside it. */
export async function makeRoom(
	parts: WindowTilerParts,
	owner: string | undefined,
): Promise<void> {
	const tracked = parts.tracked.load();
	if (!parts.makesRoomAgain || !tracked.some(({ agent }) => agent)) return;
	const plan = planRoom(await parts.readDesktop(), tracked, owner);
	if (plan.moves.length) await carryOut(plan, tracked, parts);
}
