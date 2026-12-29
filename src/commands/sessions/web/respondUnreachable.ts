import type { ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";

export function respondUnreachable(res: ServerResponse, error: string): void {
	if (res.headersSent) res.destroy();
	else respondJson(res, 502, { error });
}
