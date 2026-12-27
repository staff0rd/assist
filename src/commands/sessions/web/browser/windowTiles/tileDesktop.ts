import { carryOut } from "./carryOut";
import { planTiles } from "./planTiles";
import type { Desktop, Opening, WindowTilerParts } from "./types";

export async function tileDesktop(
	desktop: Desktop,
	parts: WindowTilerParts,
	opening?: Opening,
): Promise<void> {
	const tracked = parts.tracked.load();
	const plan = planTiles(desktop, tracked, opening, parts.makesRoomAgain);
	await carryOut(plan, tracked, parts);
}
