import { clickElement } from "./clickElement";
import type { RefMap } from "./createRefMap";
import { resolveRef } from "./resolveRef";
import { typeIntoElement } from "./typeIntoElement";
import type { ActionRequest } from "./types";
import { uploadFile } from "./uploadFile";

export function actOnRef(refs: RefMap, request: ActionRequest): void {
	if (request.op === "upload") return uploadFile(refs, request);
	const element = resolveRef(refs, request.ref);
	if (request.op === "click") clickElement(element, request.ref);
	else typeIntoElement(element, request.ref, request.text, request.submit);
}
