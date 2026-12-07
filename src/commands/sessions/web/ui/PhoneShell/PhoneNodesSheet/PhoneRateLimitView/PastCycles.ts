import type { UsagePeakRow } from "../../../../../../../shared/db/listUsagePeaks";

export const PAST_CYCLES_PAGE_SIZE = 30;

export type LoadedPastCycles = {
	kind: "loaded";
	rows: UsagePeakRow[];
	total: number;
	page: number;
	loadingMore: boolean;
	moreError?: string;
};

export type PastCycles =
	| { kind: "loading" }
	| { kind: "error"; message: string }
	| LoadedPastCycles;

export const errorMessage = (error: unknown) =>
	error instanceof Error ? error.message : String(error);
