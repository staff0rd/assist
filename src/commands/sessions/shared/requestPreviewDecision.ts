import { connectToDaemon } from "../daemon/connectToDaemon";
import { currentClaudeTaskId } from "./currentClaudeTaskId";
import { readSocketLines } from "../daemon/readSocketLines";
import { previewCommandKey } from "./previewCommandKey";
import { settlePreviewLine } from "./settlePreviewLine";
import type { PreviewOutcome } from "./PreviewOutcome";
import type { PrPreview } from "./SessionInfoBase";

export type PreviewRequest = PrPreview & {
	sessionId: string;
	/** The reference the agent was given for this preview. */
	ref?: string;
};

export function requestPreviewDecision(
	request: PreviewRequest,
	{
		signal,
		previewKey = previewCommandKey.value,
		quiet,
	}: { signal?: AbortSignal; previewKey?: string; quiet?: boolean } = {},
): Promise<PreviewOutcome> {
	return new Promise((resolve, reject) => {
		connectToDaemon().then((socket) => {
			let settled = false;
			const finish = (error?: Error, outcome?: PreviewOutcome) => {
				if (settled) return;
				settled = true;
				socket.destroy();
				if (error) reject(error);
				else resolve(outcome as PreviewOutcome);
			};
			const abandon = () => finish(new Error("no longer waiting"));
			if (signal?.aborted) return abandon();
			signal?.addEventListener("abort", abandon, { once: true });
			readSocketLines(socket, (line) =>
				settlePreviewLine(line, request.requestId, finish, quiet),
			);
			socket.on("error", (error) => finish(error));
			socket.on("close", () =>
				finish(new Error("daemon closed before a decision was made")),
			);
			socket.write(
				`${JSON.stringify({ type: "pr-preview", ...request, taskId: currentClaudeTaskId(), previewKey })}\n`,
			);
		}, reject);
	});
}
