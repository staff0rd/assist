import type { OpRunner } from "./createOpRunner";

export type OpAccount = {
	/** What the CLI's `--account` takes. */
	id: string;
	/** What the user knows it by. */
	name: string;
};

type OpListedAccount = { url: string; email?: string; user_uuid: string };

/** The accounts the 1Password CLI can use, which it lists without asking the user to unlock 1Password. */
export async function listOpAccounts(op: OpRunner): Promise<OpAccount[]> {
	const listed = JSON.parse(
		(await op(["account", "list", "--format", "json"])) || "[]",
	) as OpListedAccount[];
	return listed.map(({ url, email, user_uuid }) => {
		const shared = listed.filter((other) => other.url === url).length > 1;
		return {
			id: user_uuid,
			name: shared && email ? `${url} ${email}` : url,
		};
	});
}
