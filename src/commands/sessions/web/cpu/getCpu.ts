import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../shared/web";
import { cpuSampler } from "./cpuSampler";

export function getCpu(_req: IncomingMessage, res: ServerResponse): void {
	respondJson(res, 200, cpuSampler.reading());
}
