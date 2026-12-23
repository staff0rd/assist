import { aimAtRef } from "./aimAtRef";
import { pageRefs } from "./createRefMap";
import { isMainFrame } from "./isMainFrame";
import { showMouseInFrame } from "./showMouseInFrame";
import {
	type Aim,
	type AimRequest,
	BROWSER_AIM_TYPE,
	BROWSER_MOUSE_TYPE,
} from "./types";

export function answerMouseMessage(
	message: unknown,
): Promise<Aim | true | undefined> | undefined {
	const { type } = (message ?? {}) as { type?: unknown };
	if (type === BROWSER_AIM_TYPE)
		// why: a stale or disabled ref is reported by the action itself, which follows
		return aimAtRef(pageRefs, message as AimRequest).catch(() => undefined);
	if (type !== BROWSER_MOUSE_TYPE || !isMainFrame()) return undefined;
	return showMouseInFrame(message as Aim).then(() => true);
}
