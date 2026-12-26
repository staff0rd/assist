import { randomUUID } from "node:crypto";
import type { CaptureHome } from "./createCaptureHome";
import { requestDaemon } from "./requestDaemon";

// why: the app claims the session only once its terminal first resizes, just after it opens
const VIEWER_WAIT_MS = 10_000;
const RETRY_MS = 250;

type CapturePin = {
	session: string;
	area: string;
	pin: string;
	label?: string;
	phase?: number;
};

/** Sends an unlock PIN to the app viewing the session, as `assist <area> unlock` does from inside it. */
export async function sendCapturePin(
	capture: CaptureHome | undefined,
	{ session, ...pin }: CapturePin,
): Promise<void> {
	const sessionId = capture?.sessionIds.get(session);
	if (!capture || !sessionId)
		throw new Error(`pin action needs a session step for "${session}"`);
	const deadline = Date.now() + VIEWER_WAIT_MS;
	while (Date.now() < deadline) {
		const reply = await requestDaemon(
			capture.home,
			{
				type: "notify-pin",
				sessionId,
				requestId: randomUUID(),
				title: `${pin.area} unlock`,
				message: `PIN ${pin.pin}`,
				...pin,
			},
			"notify-pin-result",
		);
		if ((reply as { app?: boolean }).app) return;
		await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
	}
	throw new Error(`no app viewed "${session}" to show its PIN`);
}
