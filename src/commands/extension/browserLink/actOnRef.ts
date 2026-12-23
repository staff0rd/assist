import { clickRef } from "./clickRef";
import type { RefMap } from "./createRefMap";
import { resolveRef } from "./resolveRef";
import { typeIntoElement } from "./typeIntoElement";
import type { ActionRequest } from "./types";
import { uploadFile } from "./uploadFile";

export async function actOnRef(
	refs: RefMap,
	request: ActionRequest,
): Promise<void> {
	if (request.op === "upload") uploadFile(refs, request);
	else if (request.op === "click") await clickRef(refs, request.ref);
	else
		typeIntoElement(
			resolveRef(refs, request.ref),
			request.ref,
			request.text,
			request.submit,
		);
}
