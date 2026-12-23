import { formatToolElapsed } from "../../../../shared/formatToolElapsed";
import { describeBrowser } from "../../../extension/browserLink/describeBrowser";
import type {
	BrowserChoice,
	BrowserIdentity,
} from "../../../extension/browserLink/types";
import { relayError } from "./relayError";

export type FirefoxState = { path: string; running: boolean | undefined };

type Missing = {
	choice: BrowserChoice;
	firefox: FirefoxState | undefined;
	disconnectedAgoMs: number | undefined;
	others: BrowserIdentity[];
};

export function missingBrowserError({
	choice,
	firefox,
	disconnectedAgoMs,
	others,
}: Missing): Error {
	const agent = typeof choice === "string" ? undefined : choice.agentProfile;
	const parts = [
		agent === undefined
			? "no assist extension is connected to this web server"
			: `the agent profile ${agent} is not connected to this web server`,
	];
	if (firefox?.running === false) parts.push(`${firefox.path} is not running`);
	if (disconnectedAgoMs !== undefined)
		parts.push(
			`${agent === undefined ? "the last one" : "it"} disconnected ${formatToolElapsed(disconnectedAgoMs / 1000)} ago`,
		);
	const message = parts.join("; ");
	if (agent === undefined) return relayError(message, 503);
	const reachable =
		others.length > 0
			? `. Other browsers, reached only with --browser <id>: ${others.map(describeBrowser).join(", ")}`
			: "";
	return relayError(
		`${message}. Open it with \`assist browser open\`${reachable}`,
		503,
	);
}
