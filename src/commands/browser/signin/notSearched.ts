import type { OpAccount } from "./listOpAccounts";
import { OpLockedError } from "./OpLockedError";

/** Says why `error` kept the account from being searched. */
export function notSearched({ name }: OpAccount, error: Error): string {
	return error instanceof OpLockedError
		? `${name} was not searched, because it was not unlocked`
		: `${name} was not searched: ${error.message}`;
}
