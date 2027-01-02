import type { OpRunner } from "./createOpRunner";
import { listLoginItems } from "./listLoginItems";
import { listOpAccounts } from "./listOpAccounts";
import type { LoginItem } from "./matchLoginItems";
import { notSearched } from "./notSearched";

type LoginSearch = {
	items: LoginItem[];
	/** The names of the accounts searched, when there are several to tell apart. */
	searched: string[];
	/** A sentence for each account that could not be searched. */
	warnings: string[];
};

/** The Login items of every 1Password account. Throws when none could be searched. */
export async function searchLoginItems(op: OpRunner): Promise<LoginSearch> {
	// why: a service account token is for one account, and the CLI refuses `--account` with it
	const accounts = process.env.OP_SERVICE_ACCOUNT_TOKEN
		? []
		: await listOpAccounts(op);
	if (accounts.length < 2)
		return { items: await listLoginItems(op), searched: [], warnings: [] };

	const items = new Map<string, LoginItem>();
	const searched: string[] = [];
	const errors: Error[] = [];
	const warnings: string[] = [];
	// why: one at a time, as each account can ask the user to unlock it
	for (const account of accounts) {
		try {
			for (const item of await listLoginItems(op, account))
				if (!items.has(item.id)) items.set(item.id, item);
			searched.push(account.name);
		} catch (error) {
			errors.push(error as Error);
			warnings.push(`${notSearched(account, error as Error)}.`);
		}
	}
	if (searched.length === 0) throw errors[0];
	return { items: [...items.values()], searched, warnings };
}
