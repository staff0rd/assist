import type { browserApi } from "./browserApi";
import { existingContainers } from "./existingContainers";
import { loginContainers } from "./loginContainers";
import { openTabs } from "./openTabs";
import { tabSummaries } from "./tabSummaries";
import type { BrowserReply, WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function listTabs(
	api: Api,
	owner?: WindowOwner,
): Promise<BrowserReply> {
	const tabs = await Promise.all(
		(await openTabs(api, owner)).map(async (tab) =>
			tabSummaries(tab, await loginContainers.loginOf(tab)),
		),
	);
	return {
		ok: true,
		result: {
			tabUrl: "",
			tabs: tabs.flat(),
			containers:
				api.contextualIdentities !== undefined &&
				(await existingContainers(api)),
		},
	};
}
