import type { browserApi } from "../browserLink/browserApi";
import { coversEverySite } from "./coversEverySite";
import { type GrantRequest, SCREENSHOT_ORIGIN } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

// why: Firefox grants a permission only on a click in one of the extension's pages, so without a click only what it already covers can be allowed
export async function canAllowRemotely(
	api: Api,
	{ subject }: Pick<GrantRequest, "subject">,
): Promise<boolean> {
	const all = await api.permissions?.getAll().catch(() => undefined);
	const origins = all?.origins ?? [];
	return subject === "screenshots"
		? origins.includes(SCREENSHOT_ORIGIN)
		: coversEverySite(origins);
}
