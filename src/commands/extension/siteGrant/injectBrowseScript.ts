import type { browserApi } from "../browserLink/browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const BROWSE_SCRIPT = "browse.js";

export async function injectBrowseScript(
	api: Api,
	tabId: number,
): Promise<string | undefined> {
	if (!api.scripting)
		return "this Firefox has no scripting API to reach the tab";
	try {
		await api.scripting.executeScript({
			target: { tabId },
			files: [BROWSE_SCRIPT],
		});
		return undefined;
	} catch (error) {
		return `could not load assist into the tab: ${error instanceof Error ? error.message : String(error)}`;
	}
}
