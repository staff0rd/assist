import type {
	BrowserChoice,
	BrowserRequest,
} from "../extension/browserLink/types";
import { inWebSession } from "../sessions/shared/inWebSession";
import { createHandover } from "./createHandover";
import { createPromptWatch } from "./createPromptWatch";
import type { RelayResult } from "./readRelayResponse";
import { readWithinLimit } from "./readWithinLimit";
import { resumedRequest } from "./resumedRequest";
import { sendRelayRequest } from "./sendRelayRequest";
import { serverStopped } from "./serverStopped";

export async function postBrowserRequest(
	server: string,
	request: BrowserRequest & { browser: BrowserChoice },
): Promise<RelayResult> {
	const { after, resume } = resumedRequest.next(request.op);
	const untilAnswered = inWebSession();
	const handover =
		untilAnswered && !resume
			? createHandover(server, request.op, after)
			: undefined;
	const watch = createPromptWatch(server, request, handover);
	const sent = untilAnswered ? { ...request, untilAnswered } : request;
	try {
		const result = await readWithinLimit(
			(signal) => sendRelayRequest(server, sent, resume, signal),
			request.op,
			untilAnswered,
			watch,
		).catch((error: Error) => {
			const stopped = serverStopped(error, watch.asking(), !!resume);
			if (!stopped) throw error;
			return stopped;
		});
		// why: the daemon started a newer run of this command, which reports the result
		if (result === "handed over" && !handover) process.exit(1);
		await handover?.leaveIfTaken(result === "handed over");
		return watch.explain(result as RelayResult);
	} finally {
		watch.answered();
	}
}
