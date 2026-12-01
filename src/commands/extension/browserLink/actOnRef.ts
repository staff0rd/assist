import { clickElement } from "./clickElement";
import type { RefMap } from "./createRefMap";
import { resolveRef } from "./resolveRef";
import { typeIntoElement } from "./typeIntoElement";
import type { ActionRequest } from "./types";

export function actOnRef(refs: RefMap, request: ActionRequest): void {
	const element = resolveRef(refs, request.ref);
	if (request.op === "click") clickElement(element, request.ref);
	else typeIntoElement(element, request.ref, request.text, request.submit);
}
