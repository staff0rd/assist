import type { browserApi } from "../browserLink/browserApi";
import { SCREENSHOT_ORIGIN } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Whether Firefox has granted the extension every site, or undefined when it can't tell. Says nothing about which sites the user allowed in assist. */
export async function holdsAllSites(api: Api): Promise<boolean | undefined> {
	return api.permissions
		?.contains({ origins: [SCREENSHOT_ORIGIN] })
		.catch(() => undefined);
}
