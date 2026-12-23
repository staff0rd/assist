import { formatToolElapsed } from "../../../../shared/formatToolElapsed";
import { relayError } from "./relayError";

export function noExtensionError(
	firefoxRunning: boolean | undefined,
	disconnectedAgoMs?: number,
): Error {
	if (firefoxRunning === false)
		return relayError(
			"the browser is closed: Firefox is not running. Open it with `assist browser open`",
			503,
		);
	const message = firefoxRunning
		? "Firefox is open, but the assist extension is not connected to this web server"
		: "no assist extension is connected to this web server";
	return relayError(
		disconnectedAgoMs === undefined
			? message
			: `${message}; the last one disconnected ${formatToolElapsed(disconnectedAgoMs / 1000)} ago`,
		503,
	);
}
