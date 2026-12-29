import type { browserApi } from "../browserLink/browserApi";
import { holdsAllSites } from "./holdsAllSites";
import { screenshotsAllowedAt } from "./screenshotsAllowedAt";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Whether a screenshot, of any site, can be taken without asking the user. */
export async function canScreenshot(api: Api): Promise<boolean> {
	const allowed = (await screenshotsAllowedAt()) !== undefined;
	return allowed && (await holdsAllSites(api)) === true;
}
