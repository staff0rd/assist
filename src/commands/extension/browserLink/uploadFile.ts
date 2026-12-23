import type { RefMap } from "./createRefMap";
import { resolveFileInput } from "./resolveFileInput";
import { scrollToMiddle } from "./scrollToMiddle";
import type { UploadRequest } from "./types";

export function uploadFile(refs: RefMap, request: UploadRequest): void {
	const input = resolveFileInput(refs, request.ref);
	if (input.matches(":disabled"))
		throw new Error(`${refs.refFor(input)} is disabled`);
	const bytes = Uint8Array.from(atob(request.base64), (char) =>
		char.charCodeAt(0),
	);
	const transfer = new DataTransfer();
	transfer.items.add(new File([bytes], request.name, { type: request.mime }));
	scrollToMiddle(input);
	input.files = transfer.files;
	input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
	input.dispatchEvent(new Event("change", { bubbles: true }));
}
