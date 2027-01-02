import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../../shared/web";
import { matchLoginItems } from "../../../../browser/signin/matchLoginItems";
import { searchLoginItems } from "../../../../browser/signin/searchLoginItems";
import type { OfferedLogins } from "../../../shared/onePasswordPaths";
import { readJsonBody } from "../../readJsonBody";
import { onePasswordCli } from "./onePasswordCli";
import { refusesOnePassword } from "./refusesOnePassword";

const UNLOCK_TIMEOUT_MS = 60_000;

async function loginsFor(host: string, named: unknown): Promise<OfferedLogins> {
	const { items, searched, warnings } = await searchLoginItems(
		onePasswordCli(UNLOCK_TIMEOUT_MS),
	);
	const { matches } = matchLoginItems(items, host);
	const wanted = typeof named === "string" ? named.toLowerCase() : undefined;
	const preferred =
		matches.find(({ id }) => id.toLowerCase() === wanted) ??
		matches.find(({ title }) => title.toLowerCase() === wanted);
	return {
		logins: matches.map(({ id, title, vault, account }) => ({
			id,
			title,
			vault,
			...(account && { account }),
		})),
		searched,
		warnings,
		...(preferred && { preferred: preferred.id }),
	};
}

/** Lists the site's logins, by title, vault and account only. */
export async function listOnePasswordLogins(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	if (await refusesOnePassword(req, res)) return;
	const body = (await readJsonBody(req).catch(() => undefined)) as
		| { host?: unknown; item?: unknown }
		| undefined;
	if (typeof body?.host !== "string" || !body.host)
		return respondJson(res, 400, { error: "Invalid site" });
	try {
		respondJson(res, 200, await loginsFor(body.host, body.item));
	} catch (error) {
		// why: what op says can name the account, so only the pane is told
		console.log("browser link: 1Password's logins could not be listed");
		respondJson(res, 409, { error: (error as Error).message });
	}
}
