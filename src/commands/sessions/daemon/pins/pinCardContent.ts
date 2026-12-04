import { APP_PIN_AREAS } from "../../../notify/approveUnlockPin";

type Msg = Record<string, unknown>;

export type PinCardContent = {
	sessionId: string;
	area: string;
	pin: string;
	title: string;
	message: string;
	label?: string;
	phase?: number;
};

/** The fields of a notify-pin request an app card shows, when its area can be approved from the app. */
export function pinCardContent(
	sessionId: string,
	d: Msg,
): PinCardContent | undefined {
	const { area, pin, title, message, label, phase } = d;
	if (typeof area !== "string" || !APP_PIN_AREAS.has(area)) return undefined;
	if (typeof pin !== "string") return undefined;
	if (typeof title !== "string" || typeof message !== "string")
		return undefined;
	return {
		sessionId,
		area,
		pin,
		title,
		message,
		...(typeof label === "string" && { label }),
		...(typeof phase === "number" && { phase }),
	};
}
