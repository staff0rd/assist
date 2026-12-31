/** Whole-machine CPU usage; `percent` is null until the first reading exists. */
export type CpuReading = {
	percent: number | null;
	cores: number;
	/** About the last minute of percentages, oldest first. */
	history: number[];
};
