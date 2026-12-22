import { useCallback, useRef } from "react";
import { panelKey } from "../../../SplitPanel/panelKey";
import type { SplitPanelSource } from "../../../SplitPanel/SplitPanelSource";
import type { DiffPanelMode } from "../../../toggleDiffPanel";
import type { SessionInfo } from "../../../../types";
import { useDiffPanels } from "../../../useDiffPanels";
import { DiffPanelColumn } from "./DiffPanelColumn";

export function useDiffPanelSource(
	sessionId: string | null,
	sessions: SessionInfo[],
	sendInput: (sessionId: string, data: string) => void,
): SplitPanelSource {
	const { panelFor, togglePanelMode } = useDiffPanels();
	const panel = panelFor(sessionId);
	// why: the panel entry is dropped on close, so keep its width for the slide-out
	const lastMode = useRef<DiffPanelMode>("half");
	if (panel) lastMode.current = panel.mode;
	const onToggleMode = useCallback(() => {
		if (sessionId !== null) togglePanelMode(sessionId);
	}, [sessionId, togglePanelMode]);
	return {
		key: panelKey("diff", sessionId),
		content:
			panel && sessionId !== null ? (
				<DiffPanelColumn
					key={sessionId}
					sessionId={sessionId}
					panel={panel}
					sessions={sessions}
					sendInput={sendInput}
				/>
			) : null,
		mode: lastMode.current,
		onToggleMode,
	};
}
