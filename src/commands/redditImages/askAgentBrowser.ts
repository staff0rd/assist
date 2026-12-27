import { requestBrowser } from "../browser/requestBrowser";
import type {
	BrowserOp,
	BrowserRequest,
	ProbeResults,
} from "../extension/browserLink/types";
import { CollectionStopError } from "./CollectionStopError";

/** Sends one request to the agent browser. Unlike `requestTab`, a failure is thrown rather than ending the process. */
export async function askAgentBrowser<O extends BrowserOp>(
	server: string,
	request: BrowserRequest & { op: O },
): Promise<{ tabUrl: string } & ProbeResults[O]> {
	const reply = await requestBrowser<O>({ server }, request).catch(
		(error: Error) => {
			throw new CollectionStopError("unavailable", error.message);
		},
	);
	if (!reply.ok)
		throw new CollectionStopError("unavailable", reply.error, reply.tabUrl);
	return reply.result;
}
