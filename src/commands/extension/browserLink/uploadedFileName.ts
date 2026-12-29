import type { ProbeRequest } from "./types";

export function uploadedFileName(request: ProbeRequest): string | undefined {
	return request.op === "upload" ? request.name : undefined;
}
