import { loadConfig } from "../../../../shared/loadConfig";
import { cpuHistoryStore } from "./cpuHistoryStore";
import { cpuSampler } from "./cpuSampler";

export function startCpuSampler(port: number): void {
	cpuSampler.start(
		loadConfig().sessions?.cpuHistoryMinutes ?? 5,
		cpuHistoryStore(port),
	);
}
