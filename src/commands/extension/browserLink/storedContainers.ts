import { extensionStorage } from "../sendToAssist/extensionStorage";
import type { TabLogin } from "./types";

type LoginContainer = TabLogin & { cookieStoreId: string };

const KEY = "loginContainers";

async function all(): Promise<LoginContainer[]> {
	const value = (await extensionStorage()?.get(KEY))?.[KEY];
	return Array.isArray(value) ? value : [];
}

/** Which container is each login's, kept across Firefox restarts as containers are. */
export const storedContainers = {
	all,
	async add(added: LoginContainer): Promise<void> {
		const others = (await all()).filter(
			({ itemId, cookieStoreId }) =>
				itemId !== added.itemId &&
				// why: Firefox numbers containers from the start again if it loses its list of them
				cookieStoreId !== added.cookieStoreId,
		);
		await extensionStorage()?.set({ [KEY]: [...others, added] });
	},
};
