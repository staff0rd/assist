import { relayError } from "./relayError";

export const noReplyError = (timeoutMs: number) =>
	relayError(
		`the assist extension did not reply within ${timeoutMs / 1000}s`,
		504,
	);
