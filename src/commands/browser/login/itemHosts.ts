import { loadJson, saveJson } from "../../../shared/loadJson";
import type { OpRunner } from "../signin/createOpRunner";
import { websiteHost } from "../signin/matchLoginItems";

const FILE = "browser-login-hosts.json";
const RECHECK_MS = 24 * 60 * 60 * 1000;
const RETRY_MS = 10 * 60 * 1000;

type Known = { hosts?: string[]; error?: string; recheckAt: number };

async function readHosts(op: OpRunner, item: string): Promise<string[]> {
	const { urls = [] } = JSON.parse(
		await op(["item", "get", item, "--format", "json"]),
	) as { urls?: { href?: string }[] };
	const hosts = urls.map(({ href }) => href && websiteHost(href));
	return [...new Set(hosts.filter((host) => host !== undefined))] as string[];
}

/** The website hosts of each 1Password item, remembered on disk so that opening a page rarely asks 1Password. `error` is set for an item whose websites were never read. */
export async function itemHosts(
	items: string[],
	createOp: () => OpRunner,
): Promise<Map<string, { hosts?: string[]; error?: string }>> {
	const known = new Map(Object.entries(loadJson<Record<string, Known>>(FILE)));
	const due = [...new Set(items)].filter(
		(item) => (known.get(item)?.recheckAt ?? 0) <= Date.now(),
	);
	// why: one at a time, as each call made while 1Password is locked asks to unlock it
	for (const item of due) {
		try {
			known.set(item, {
				hosts: await readHosts(createOp(), item),
				recheckAt: Date.now() + RECHECK_MS,
			});
		} catch (error) {
			const hosts = known.get(item)?.hosts;
			known.set(item, {
				...(hosts ? { hosts } : { error: (error as Error).message }),
				recheckAt: Date.now() + RETRY_MS,
			});
		}
	}
	if (due.length > 0) saveJson(FILE, Object.fromEntries(known));
	return known;
}
