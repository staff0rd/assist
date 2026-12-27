import chalk from "chalk";
import type {
	BrowserIdentity,
	BrowserOp,
	BrowserRequest,
	ProbeResults,
} from "../extension/browserLink/types";
import { formatAnsweringBrowser } from "./formatAnsweringBrowser";
import { type BrowserTarget, requestBrowser } from "./requestBrowser";

const NAMES_BROWSER: BrowserOp[] = ["status", "tabs"];

function fail(message: string): never {
	console.error(chalk.red(`Error: ${message}`));
	process.exit(1);
}

export async function requestTab<O extends BrowserOp>(
	target: BrowserTarget,
	request: BrowserRequest & { op: O },
): Promise<
	{ tabUrl: string } & ProbeResults[O] & {
			version: string;
			browser?: BrowserIdentity;
			extensionUpdate?: string;
		}
> {
	const reply = await requestBrowser<O>(target, request).catch((error: Error) =>
		fail(error.message),
	);
	if (NAMES_BROWSER.includes(request.op) || (reply.browsers?.length ?? 0) > 1)
		for (const line of formatAnsweringBrowser(reply.browser, reply.browsers))
			console.log(line);
	if (!reply.ok) {
		if (reply.tabUrl) console.log(`tab: ${reply.tabUrl}`);
		fail(reply.error);
	}
	if (reply.result.tabUrl) console.log(`tab: ${reply.result.tabUrl}`);
	const { version, browser, extensionUpdate } = reply;
	return { ...reply.result, version, browser, extensionUpdate };
}
