import type { ReactNode } from "react";
import type { DiffPanelMode } from "../toggleDiffPanel";

/** What one kind of panel (preview, Rules…) would show; `content` null means closed. */
export type SplitPanelSource = {
	/** Identifies the panel in the stack, e.g. `diff:<sessionId>`. */
	key: string;
	/** A value it hasn't had before while open (a new preview) puts it back on top. */
	openKey?: string;
	content: ReactNode;
	mode: DiffPanelMode;
	onToggleMode: () => void;
	regionProps?: Record<string, string | undefined>;
};
