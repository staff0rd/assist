import { getDb } from "../../../shared/db/getDb";
import { listRepoConfigs } from "../../../shared/db/listRepoConfigs";
import { items } from "../../../shared/db/schema";
import type { SharedRule } from "../../../shared/types";
import { getCurrentOrigin } from "../../backlog/getCurrentOrigin";
import { isFullOrigin } from "./isFullOrigin";

export async function knownRepoOrigins(
	rules: SharedRule[],
	cwd: string,
): Promise<string[]> {
	const orm = await getDb();
	const rows = await orm.selectDistinct({ origin: items.origin }).from(items);
	const origins = [
		...rules.flatMap(({ repos }) => repos),
		getCurrentOrigin(cwd),
		...rows.map(({ origin }) => origin),
		...Object.keys(await listRepoConfigs(orm)),
	].filter(isFullOrigin);
	return origins.filter(
		(origin, index) =>
			origins.findIndex(
				(other) => other.toLowerCase() === origin.toLowerCase(),
			) === index,
	);
}
