import type { OpRunner } from "./createOpRunner";
import type { LoginItem } from "./matchLoginItems";

type OpListedItem = {
	id: string;
	title: string;
	vault?: { name?: string };
	urls?: { href?: string }[];
};

export async function listLoginItems(op: OpRunner): Promise<LoginItem[]> {
	const listed = JSON.parse(
		await op(["item", "list", "--categories", "Login", "--format", "json"]),
	) as OpListedItem[];
	return listed.map(({ id, title, vault, urls }) => ({
		id,
		title,
		vault: vault?.name ?? "",
		urls: (urls ?? []).flatMap(({ href }) => (href ? [href] : [])),
	}));
}
