import type { OpRunner } from "./createOpRunner";
import type { OpAccount } from "./listOpAccounts";
import type { LoginItem } from "./matchLoginItems";

type OpListedItem = {
	id: string;
	title: string;
	vault?: { name?: string };
	urls?: { href?: string }[];
};

/** The Login items in `account`, or in the CLI's own default without one. */
export async function listLoginItems(
	op: OpRunner,
	account?: OpAccount,
): Promise<LoginItem[]> {
	const listed = JSON.parse(
		await op([
			"item",
			"list",
			"--categories",
			"Login",
			"--format",
			"json",
			...(account ? ["--account", account.id] : []),
		]),
	) as OpListedItem[];
	return listed.map(({ id, title, vault, urls }) => ({
		id,
		title,
		vault: vault?.name ?? "",
		urls: (urls ?? []).flatMap(({ href }) => (href ? [href] : [])),
		...(account && { account }),
	}));
}
