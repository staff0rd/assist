import { clickRef } from "./clickRef";
import type { RefMap } from "./createRefMap";
import { typeIntoRef } from "./typeIntoRef";
import type { ActionRequest } from "./types";
import { uploadFile } from "./uploadFile";

export async function actOnRef(
	refs: RefMap,
	request: ActionRequest,
): Promise<void> {
	if (request.op === "upload") await uploadFile(refs, request);
	else if (request.op === "click") await clickRef(refs, request.ref);
	else await typeIntoRef(refs, request);
}
