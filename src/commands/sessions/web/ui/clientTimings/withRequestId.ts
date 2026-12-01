import { requestIdParam } from "../../../../../shared/requestIdParam";

function newRequestId(): string {
	return Math.random().toString(36).slice(2, 10).padEnd(8, "0");
}

export function withRequestId(path: string): { rid: string; path: string } {
	const rid = newRequestId();
	const separator = path.includes("?") ? "&" : "?";
	return { rid, path: `${path}${separator}${requestIdParam}=${rid}` };
}
