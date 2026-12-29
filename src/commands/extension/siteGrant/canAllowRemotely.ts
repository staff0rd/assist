import type { browserApi } from "../browserLink/browserApi";
import { coversEverySite } from "./coversEverySite";

type Api = NonNullable<ReturnType<typeof browserApi>>;

// why: Firefox grants a permission only on a click in one of the extension's pages, so without a click only what it already covers can be allowed
export async function canAllowRemotely(api: Api): Promise<boolean> {
	const all = await api.permissions?.getAll().catch(() => undefined);
	return coversEverySite(all?.origins ?? []);
}
