import type { RefMap } from "./createRefMap";
import { resolveFileInput } from "./resolveFileInput";
import { showMouseAt } from "./showMouseAt";
import type { UploadRequest } from "./types";

export function enabledInput(refs: RefMap, ref?: string): HTMLInputElement {
	const input = resolveFileInput(refs, ref);
	if (input.matches(":disabled"))
		throw new Error(`${refs.refFor(input)} is disabled`);
	return input;
}

export async function uploadFile(
	refs: RefMap,
	request: UploadRequest,
): Promise<void> {
	const target = enabledInput(refs, request.ref);
	const bytes = Uint8Array.from(atob(request.base64), (char) =>
		char.charCodeAt(0),
	);
	const transfer = new DataTransfer();
	transfer.items.add(new File([bytes], request.name, { type: request.mime }));
	await showMouseAt(target, "outline");
	// why: the page may have replaced or disabled the input during the glide
	const input = enabledInput(refs, request.ref);
	input.files = transfer.files;
	input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
	input.dispatchEvent(new Event("change", { bubbles: true }));
}
