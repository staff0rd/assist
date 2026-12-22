import {
	MAX_UPLOAD_BYTES,
	type UploadRequest,
} from "../../../extension/browserLink/types";
import { isElementRef } from "./isElementRef";

const MAX_BASE64_CHARS = Math.ceil(MAX_UPLOAD_BYTES / 3) * 4;

export function parseUploadRequest(
	url: string | undefined,
	{ ref, name, mime, base64 }: Record<string, unknown>,
): UploadRequest | undefined {
	if (ref !== undefined && !isElementRef(ref)) return undefined;
	if (typeof name !== "string" || !name) return undefined;
	if (typeof mime !== "string" || typeof base64 !== "string") return undefined;
	if (base64.length > MAX_BASE64_CHARS) return undefined;
	return { op: "upload", url, ref, name, mime, base64 };
}
