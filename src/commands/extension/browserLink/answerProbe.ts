import { actOnRef } from "./actOnRef";
import { buildElementTree } from "./buildElementTree";
import { pageRefs } from "./createRefMap";
import { inspectPage } from "./inspectPage";
import { showRunApproval } from "./showRunApproval";
import {
	type BrowserRequest,
	type ProbeAnswer,
	RUN_APPROVAL_TIMEOUT_MS,
} from "./types";

export async function answerProbe(
	request: BrowserRequest,
): Promise<ProbeAnswer> {
	try {
		if (request.op === "snapshot")
			return {
				running: true,
				result: { html: document.documentElement.outerHTML },
			};
		if (request.op === "inspect")
			return { running: true, result: inspectPage(document, request) };
		if (request.op === "read")
			return {
				running: true,
				result: {
					tree: buildElementTree(document.body, pageRefs, {
						interactive: request.interactive,
					}),
				},
			};
		if (request.op === "click" || request.op === "type") {
			actOnRef(pageRefs, request);
			return { running: true, result: {} };
		}
		if (request.op === "run")
			return {
				running: true,
				result: {
					decision: await showRunApproval(
						request.code,
						RUN_APPROVAL_TIMEOUT_MS,
					),
				},
			};
		return { running: true };
	} catch (error) {
		return {
			running: true,
			error: error instanceof Error ? error.message : String(error),
		};
	}
}
