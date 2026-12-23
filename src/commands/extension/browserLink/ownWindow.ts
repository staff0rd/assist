import { extensionStorage } from "../sendToAssist/extensionStorage";
import type { browserApi } from "./browserApi";
import type { BrowserTab } from "./pickTargetTab";
import type { WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const keyFor = ({ session }: WindowOwner) =>
	session === undefined ? "sharedWindow" : `sessionWindow:${session}`;

async function windowId(owner: WindowOwner): Promise<number | undefined> {
	const key = keyFor(owner);
	const stored = (await extensionStorage("session")?.get(key))?.[key];
	return typeof stored === "number" ? stored : undefined;
}

/** Which window belongs to which session, kept until Firefox restarts because window ids are too. */
export const ownWindow = {
	/** Empty when the owner has no window yet, or the user closed it. */
	async tabs(api: Api, owner: WindowOwner): Promise<BrowserTab[]> {
		const id = await windowId(owner);
		return id === undefined ? [] : api.tabs.query({ windowId: id });
	},
	async remember(owner: WindowOwner, id: number): Promise<void> {
		await extensionStorage("session")?.set({ [keyFor(owner)]: id });
	},
};
