import { loadConfig } from "../../../../shared/loadConfig";
import { cpuSampler } from "./cpuSampler";

export function startCpuSampler(): void {
	cpuSampler.start(loadConfig().sessions?.cpuHistoryMinutes ?? 5);
}
