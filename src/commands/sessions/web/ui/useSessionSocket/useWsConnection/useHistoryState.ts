import { useState } from "react";
import type { HistoricalSession } from "../../types";

const noHistory: HistoricalSession[] = [];

export function useHistoryState() {
	const [history, setHistory] = useState<HistoricalSession[] | null>(null);
	return {
		history: history ?? noHistory,
		historyLoaded: history !== null,
		setHistory,
	};
}
