import type { browserApi } from "../browserLink/browserApi";
import { coversEverySite } from "./coversEverySite";
import type { GrantRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

// why: Firefox grants a permission only on a click in one of the extension's pages, so without a click only a site it already covers can be allowed
export async function canAllowRemotely(
	api: Api,
	{ subject }: Pick<GrantRequest, "subject">,
): Promise<boolean> {
	if (subject !== "site") return false;
	const all = await api.permissions?.getAll().catch(() => undefined);
	return coversEverySite(all?.origins ?? []);
}
