/** Whole-machine CPU usage; `percent` is null until the first reading exists. */
export type CpuReading = {
	percent: number | null;
	cores: number;
	/** The node's configured window of percentages, oldest first. */
	history: number[];
	/** How many samples a full history holds; absent from peers older than the configurable window. */
	samples?: number;
};
