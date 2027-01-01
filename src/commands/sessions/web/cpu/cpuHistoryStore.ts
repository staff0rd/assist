import { loadJson, saveJson } from "../../../../shared/loadJson";

export type CpuSample = { at: number; percent: number };

export type CpuHistoryStore = {
	load: () => CpuSample[];
	save: (samples: CpuSample[]) => void;
};

function isSample(value: unknown): value is CpuSample {
	const sample = value as CpuSample;
	return (
		typeof sample?.at === "number" &&
		typeof sample.percent === "number" &&
		Number.isFinite(sample.at) &&
		Number.isFinite(sample.percent)
	);
}

// why: one file per port so several web servers on a machine never overwrite each other's window; saveJson writes a pid-named temp file then renames it.
export function cpuHistoryStore(port: number): CpuHistoryStore {
	const filename = `cpu-history-${port}.json`;
	return {
		load: () => {
			const { samples } = loadJson<{ samples?: unknown }>(filename);
			return Array.isArray(samples) ? samples.filter(isSample) : [];
		},
		save: (samples) => saveJson(filename, { samples }),
	};
}
