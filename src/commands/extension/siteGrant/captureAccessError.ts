import type { browserApi } from "../browserLink/browserApi";
import { holdsAllSites } from "./holdsAllSites";

type Api = NonNullable<ReturnType<typeof browserApi>>;

// why: Firefox only exposes captureTab once <all_urls> is granted; a site's own host permission is not enough
export const NEEDS_ALL_URLS =
	"Firefox does not let the assist extension access all websites (<all_urls>), which a screenshot needs; the user can turn that on in the extension's Permissions tab in about:addons";

/** Why Firefox would refuse any screenshot; undefined when it holds the access or can't tell. */
export async function captureAccessError(
	api: Api,
): Promise<string | undefined> {
	return (await holdsAllSites(api)) === false ? NEEDS_ALL_URLS : undefined;
}
