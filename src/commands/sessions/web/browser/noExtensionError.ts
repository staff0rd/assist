import { formatToolElapsed } from "../../../../shared/formatToolElapsed";
import { relayError } from "./relayError";

export function noExtensionError(disconnectedAgoMs?: number): Error {
	const message = "no assist extension is connected to this web server";
	return relayError(
		disconnectedAgoMs === undefined
			? message
			: `${message}; the last one disconnected ${formatToolElapsed(disconnectedAgoMs / 1000)} ago`,
		503,
	);
}
