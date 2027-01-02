import type { OpRunner } from "../signin/createOpRunner";
import { readItemSummary } from "./readItemSummary";

/** The ID of the 1Password item with this name or ID, without revealing its values. */
export async function loginItemId(op: OpRunner, item: string): Promise<string> {
	return (await readItemSummary(op, item)).id;
}
