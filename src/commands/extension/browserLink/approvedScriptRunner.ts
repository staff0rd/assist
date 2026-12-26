import type { browserApi, UserScriptsApi } from "./browserApi";
import { openTabInOwnWindow } from "./openTabInOwnWindow";
import type { WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function approvedScriptRunner(
	api: Api,
	owner?: WindowOwner,
): Promise<Required<UserScriptsApi> | string> {
	const granted = await api.permissions
		?.contains({ permissions: ["userScripts"] })
		.catch(() => false);
	if (!granted) {
		// why: openOptionsPage can cover the page another session is on
		const opening = owner
			? openTabInOwnWindow(
					api,
					{ url: api.runtime.getURL("options.html") },
					owner,
				)
			: api.runtime.openOptionsPage?.();
		await opening?.catch(() => undefined);
		return "the assist extension lacks the optional userScripts permission; click Allow scripts on the extension's options page (opened in Firefox now) and run again";
	}
	const execute = api.userScripts?.execute;
	if (!execute)
		return "this Firefox has no userScripts.execute (needs Firefox 153 or later)";
	return { execute: execute.bind(api.userScripts) };
}
