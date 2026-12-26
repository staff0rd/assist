import type { browserApi } from "./browserApi";
import { storedContainers } from "./storedContainers";
import type { LoginContainer } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** The login containers that still exist; the user can delete one in Firefox's settings. */
export async function existingContainers(api: Api): Promise<LoginContainer[]> {
	const existing = (await api.contextualIdentities?.query({})) ?? [];
	return (await storedContainers.all()).filter((known) =>
		existing.some(({ cookieStoreId }) => cookieStoreId === known.cookieStoreId),
	);
}
