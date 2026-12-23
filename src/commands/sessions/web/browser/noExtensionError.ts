import { formatToolElapsed } from "../../../../shared/formatToolElapsed";
import { relayError } from "./relayError";

export type FirefoxState = { path: string; running: boolean | undefined };

export function noExtensionError(
	firefox: FirefoxState | undefined,
	disconnectedAgoMs?: number,
): Error {
	if (firefox?.running === false)
		return relayError(
			`the browser is closed: ${firefox.path} is not running. Open it with \`assist browser open\``,
			503,
		);
	const message = firefox?.running
		? "Firefox is open, but the assist extension is not connected to this web server"
		: "no assist extension is connected to this web server";
	return relayError(
		disconnectedAgoMs === undefined
			? message
			: `${message}; the last one disconnected ${formatToolElapsed(disconnectedAgoMs / 1000)} ago`,
		503,
	);
}
