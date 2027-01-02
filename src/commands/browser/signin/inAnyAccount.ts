import type { OpRunner } from "./createOpRunner";
import { listOpAccounts, type OpAccount } from "./listOpAccounts";
import { notSearched } from "./notSearched";

const MISSING = /isn't an item/i;
const AMBIGUOUS = /more than one item/i;

async function otherAccounts(op: OpRunner): Promise<OpAccount[]> {
	// why: a service account token is for one account, and the CLI refuses `--account` with it
	if (process.env.OP_SERVICE_ACCOUNT_TOKEN) return [];
	const accounts = await listOpAccounts(op).catch(() => []);
	return accounts.length > 1 ? accounts : [];
}

/** What `read` gives for the 1Password item with this name or ID, from the CLI's default account or else the first other one that has it. `account` is set when it was not the default. */
export async function inAnyAccount<T>(
	op: OpRunner,
	item: string,
	read: (account?: string) => Promise<T>,
): Promise<{ found: T; account?: OpAccount }> {
	let failure: Error;
	try {
		// why: the default goes first so that a name used in several accounts keeps meaning the same item
		return { found: await read() };
	} catch (error) {
		failure = error as Error;
	}
	if (AMBIGUOUS.test(failure.message)) throw failure;

	const missing: string[] = [];
	const notes: string[] = [];
	// why: one at a time, as each account can ask the user to unlock it
	for (const account of await otherAccounts(op)) {
		try {
			return { found: await read(account.id), account };
		} catch (error) {
			const { message } = error as Error;
			if (AMBIGUOUS.test(message)) throw error;
			if (MISSING.test(message)) missing.push(account.name);
			else notes.push(notSearched(account, error as Error));
		}
	}
	if (missing.length === 0) throw failure;
	throw new Error(
		[
			`no 1Password item ${JSON.stringify(item)} in ${missing.join(" or ")}`,
			...notes,
		].join("; "),
	);
}
