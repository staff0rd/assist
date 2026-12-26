import { actOnRef } from "./actOnRef";
import { fillSignin } from "./fillSignin";
import { pageRefs } from "./createRefMap";
import { inspectPage } from "./inspectPage";
import { isActionRequest } from "./isActionRequest";
import { pageTree } from "./pageTree";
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
		if (request.op === "read" || request.op === "find")
			return { running: true, result: pageTree(request) };
		if (isActionRequest(request)) {
			await actOnRef(pageRefs, request);
			return { running: true, result: {} };
		}
		if (request.op === "signin")
			return { running: true, result: await fillSignin(request) };
		if (request.op === "run")
			return {
				running: true,
				result: {
					decision: await showRunApproval(
						request.code,
						RUN_APPROVAL_TIMEOUT_MS,
					),
					host: location.host,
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
