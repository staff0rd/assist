import type { ActionRequest } from "./types";

const ACTION_OPS: string[] = [
	"click",
	"type",
	"upload",
] satisfies ActionRequest["op"][];

export function isActionRequest<R extends { op?: string }>(
	request: R,
): request is Extract<R, { op: ActionRequest["op"] }> {
	return request.op !== undefined && ACTION_OPS.includes(request.op);
}
