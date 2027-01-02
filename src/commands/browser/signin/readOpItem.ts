import type { OpRunner } from "./createOpRunner";

export type OpField = {
	purpose?: string;
	type?: string;
	value?: string;
	totp?: string;
};

type OpItem = {
	id: string;
	title: string;
	vault?: { name?: string };
	fields?: OpField[];
	urls?: { href?: string }[];
};

/** The item with its values, from the account with the ID `account`, or from the CLI's own default without one. */
export async function readOpItem(
	op: OpRunner,
	item: string,
	account?: string,
): Promise<OpItem> {
	const from = account ? ["--account", account] : [];
	return JSON.parse(
		await op(["item", "get", item, "--reveal", "--format", "json", ...from]),
	) as OpItem;
}
