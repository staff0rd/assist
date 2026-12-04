import { requestDaemonReply } from "../sessions/daemon/requestDaemonReply";

const ACK_TIMEOUT_MS = 1_000;

/** Tells the daemon a PIN was confirmed here, so an iOS app card still showing it clears. */
export async function announceUnlockConfirmed(
	area: string,
	pin: string,
): Promise<void> {
	await requestDaemonReply(
		{ type: "unlock-pin-confirmed", area, pin },
		"unlock-pin-confirmed-ack",
		ACK_TIMEOUT_MS,
	);
}
