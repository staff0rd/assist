import type { browserApi } from "./browserApi";
import { BROWSER_LOCATE_TYPE, MAIN_FRAME_ID } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const EMBEDDED_REF = /^ref_([a-z0-9]+)_\d+$/;

export async function locateRefFrame(
	api: Api,
	tabId: number,
	ref: string,
): Promise<number | undefined> {
	const label = EMBEDDED_REF.exec(ref)?.[1];
	if (!label) return MAIN_FRAME_ID;
	// why: deliberately sent to every frame; only the document that minted the label answers
	const frameId = await api.tabs
		.sendMessage(tabId, { type: BROWSER_LOCATE_TYPE, label })
		.catch(() => undefined);
	return typeof frameId === "number" && frameId > 0 ? frameId : undefined;
}
