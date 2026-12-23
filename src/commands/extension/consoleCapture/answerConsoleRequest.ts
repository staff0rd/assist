import type { BrowserReply, ConsoleRequest } from "../browserLink/types";
import { isRecordingConsole } from "./isRecordingConsole";
import { readConsoleEntries } from "./readConsoleEntries";
import { CONSOLE_DEFAULT_LIMIT } from "./types";

export async function answerConsoleRequest(
	request: ConsoleRequest,
	{ tabs, tabUrl = "" }: { tabs?: { id?: number }[]; tabUrl?: string } = {},
): Promise<BrowserReply> {
	const recording = await isRecordingConsole();
	const entries = recording
		? await readConsoleEntries({
				tabIds: tabs?.map(({ id }) => id),
				since:
					request.sinceMs === undefined
						? undefined
						: Date.now() - request.sinceMs,
				grep: request.grep,
				limit: request.limit ?? CONSOLE_DEFAULT_LIMIT,
			})
		: [];
	return { ok: true, result: { tabUrl, recording, entries } };
}
