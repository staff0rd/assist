import type { ReactNode } from "react";
import type { DiffPanelMode } from "../toggleDiffPanel";

/** What one kind of panel (preview, Rules…) would show; `content` null means closed. */
export type SplitPanelSource = {
	content: ReactNode;
	mode: DiffPanelMode;
	onToggleMode: () => void;
	regionProps?: Record<string, string | undefined>;
};
