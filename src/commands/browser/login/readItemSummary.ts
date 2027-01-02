import type { OpRunner } from "../signin/createOpRunner";
import { inAnyAccount } from "../signin/inAnyAccount";

type ItemSummary = { id: string; urls?: { href?: string }[] };

/** The ID and websites of the 1Password item with this name or ID, whichever account it is in, without revealing its values. */
export async function readItemSummary(
	op: OpRunner,
	item: string,
): Promise<ItemSummary> {
	const { found } = await inAnyAccount(op, item, (account) =>
		op([
			"item",
			"get",
			item,
			"--format",
			"json",
			...(account ? ["--account", account] : []),
		]),
	);
	return JSON.parse(found) as ItemSummary;
}
