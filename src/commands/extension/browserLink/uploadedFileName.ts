import type { BrowserRequest } from "./types";

export function uploadedFileName(request: BrowserRequest): string | undefined {
	return request.op === "upload" ? request.name : undefined;
}
