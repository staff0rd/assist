import type { browserApi } from "./browserApi";
import { storedContainers } from "./storedContainers";
import type { TabLogin } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const COLORS = [
	"blue",
	"orange",
	"green",
	"pink",
	"turquoise",
	"purple",
	"yellow",
	"red",
];

let last: Promise<unknown> = Promise.resolve();

async function findOrCreate(api: Api, login: TabLogin): Promise<string> {
	if (!api.contextualIdentities)
		throw new Error(
			"the assist extension is not allowed to use containers; update it in this Firefox",
		);
	const known = await storedContainers.all();
	const existing = await api.contextualIdentities.query({});
	const own = known.find(({ itemId }) => itemId === login.itemId);
	if (
		own &&
		existing.some(({ cookieStoreId }) => cookieStoreId === own.cookieStoreId)
	)
		return own.cookieStoreId;
	const { cookieStoreId } = await api.contextualIdentities.create({
		name: login.name,
		color: COLORS[known.length % COLORS.length],
		icon: "fingerprint",
	});
	await storedContainers.add({ ...login, cookieStoreId });
	return cookieStoreId;
}

/** The Firefox container of each login, kept by its 1Password item's ID. */
export const loginContainers = {
	/** The login's cookie store, creating its container the first time. */
	open(api: Api, login: TabLogin): Promise<string> {
		// why: two first commands at once would each create a container
		const opening = last.then(() => findOrCreate(api, login));
		last = opening.catch(() => undefined);
		return opening;
	},
	/** The login whose container a tab is in, if any. */
	async loginOf(tab: {
		cookieStoreId?: string;
	}): Promise<TabLogin | undefined> {
		if (tab.cookieStoreId === undefined) return undefined;
		const container = (await storedContainers.all()).find(
			({ cookieStoreId }) => cookieStoreId === tab.cookieStoreId,
		);
		return container && { name: container.name, itemId: container.itemId };
	},
};
