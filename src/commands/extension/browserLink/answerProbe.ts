import { actOnRef } from "./actOnRef";
import { askRunApproval } from "./askRunApproval";
import { fillSignin } from "./fillSignin";
import { pageRefs } from "./createRefMap";
import { inspectPage } from "./inspectPage";
import { isActionRequest } from "./isActionRequest";
import { pageTree } from "./pageTree";
import { takeSigninStep } from "./takeSigninStep";
import type { ProbeAnswer, ProbeRequest } from "./types";

export async function answerProbe(request: ProbeRequest): Promise<ProbeAnswer> {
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
		if (request.op === "signin-step")
			return { running: true, result: await takeSigninStep(request) };
		if (request.op === "run")
			return { running: true, result: await askRunApproval(request) };
		return { running: true };
	} catch (error) {
		return {
			running: true,
			error: error instanceof Error ? error.message : String(error),
		};
	}
}
