import { findPhaseUnlockItem } from "../backlog/findPhaseUnlockItem";
import type { DocsUnlockPinState } from "./readDocsUnlockPinState";
import { recordDocsUnlock } from "./recordDocsUnlock";

export async function approveDocsUnlock({
	itemId,
	phase,
}: DocsUnlockPinState): Promise<string | undefined> {
	const found = await findPhaseUnlockItem(itemId, phase);
	if (!found) return undefined;
	await recordDocsUnlock(found.orm, itemId, phase);
	return `Approved docs changes for phase ${phase} of ${found.label}. Its sessions may edit and commit docs pages and screenshots until the item moves on from that phase or is done or won't-do.`;
}
