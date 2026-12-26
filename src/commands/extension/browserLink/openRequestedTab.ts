import type { browserApi } from "./browserApi";
import { loginContainers } from "./loginContainers";
import { openTab } from "./openTab";
import { openTabInOwnWindow } from "./openTabInOwnWindow";
import type { RequestHooks } from "./RequestHooks";
import type { TabsAction } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Opens the page, in its login's container when it is opened as one. */
export async function openRequestedTab(
	api: Api,
	action: TabsAction & { action: "open" | "open-login" },
	{ owner, beforeOpening }: RequestHooks,
) {
	const login = action.action === "open-login" ? action.login : undefined;
	const page = {
		url: action.to,
		...(login && { cookieStoreId: await loginContainers.open(api, login) }),
	};
	if (!owner) return { tab: await openTab(api, page), opened: false, login };
	return {
		...(await openTabInOwnWindow(api, page, owner, beforeOpening)),
		login,
	};
}
