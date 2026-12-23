import type { browserApi } from "./browserApi";
import {
	type ActionRequest,
	type Aim,
	BROWSER_AIM_TYPE,
	BROWSER_MOUSE_TYPE,
	MAIN_FRAME_ID,
} from "./types";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const MOUSE_CAP_MS = 1_500;

export async function glideIntoFrame(
	api: Api,
	tabId: number,
	frameId: number,
	{ op, ref }: ActionRequest,
): Promise<void> {
	const glide = async () => {
		const aim = (await api.tabs.sendMessage(
			tabId,
			{ type: BROWSER_AIM_TYPE, op, ref },
			{ frameId },
		)) as Aim | undefined;
		if (!aim) return;
		await api.tabs.sendMessage(
			tabId,
			{ ...aim, type: BROWSER_MOUSE_TYPE },
			{ frameId: MAIN_FRAME_ID },
		);
	};
	// why: the mouse is only a drawing, so failing to show it must not fail or hold up the action
	await withinMs(glide(), MOUSE_CAP_MS).catch(() => undefined);
}
