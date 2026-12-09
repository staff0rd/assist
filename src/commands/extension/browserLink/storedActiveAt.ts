import { extensionStorage } from "../sendToAssist/extensionStorage";
import { BROWSER_LINK_ACTIVE_AT_KEY } from "./types";

export async function storedActiveAt(): Promise<number | undefined> {
	const stored = (
		await extensionStorage()
			?.get(BROWSER_LINK_ACTIVE_AT_KEY)
			.catch(() => undefined)
	)?.[BROWSER_LINK_ACTIVE_AT_KEY];
	return typeof stored === "number" ? stored : undefined;
}
