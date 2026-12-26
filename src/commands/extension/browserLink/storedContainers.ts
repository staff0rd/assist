import { extensionStorage } from "../sendToAssist/extensionStorage";
import type { LoginContainer } from "./types";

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
	async remove(removed: string): Promise<void> {
		const others = (await all()).filter(
			({ cookieStoreId }) => cookieStoreId !== removed,
		);
		await extensionStorage()?.set({ [KEY]: others });
	},
};
