import { createContext, useContext } from "react";
import type { DiffPanelMode } from "../toggleDiffPanel";

type SplitPanelWidth = {
	mode: DiffPanelMode;
	full: boolean;
	stacked?: boolean;
	flipping?: boolean;
	onToggleMode?: () => void;
};

export const SplitPanelContext = createContext<SplitPanelWidth>({
	mode: "half",
	full: false,
});

export function useSplitPanelContext(): SplitPanelWidth {
	return useContext(SplitPanelContext);
}
