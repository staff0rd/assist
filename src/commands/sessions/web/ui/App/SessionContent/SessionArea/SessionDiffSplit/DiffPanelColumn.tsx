import Box from "@mui/material/Box";
import { DiffContent } from "../../../DiffContent";
import { useSplitPanelContext } from "../../../SplitPanel/useSplitPanelContext";
import type { DiffPanel } from "../../../toggleDiffPanel";
import type { SessionInfo } from "../../../../types";
import { useDiffPanels } from "../../../useDiffPanels";
import { ApiNodeContext } from "../../../../useApiNode";

function columnSx(full: boolean, stacked: boolean | undefined) {
	return {
		flex: 1,
		minWidth: 0,
		display: "flex",
		flexDirection: "column",
		overflow: "hidden",
		bgcolor: "background.paper",
		borderColor: "divider",
		...(full ? {} : stacked ? { borderTop: 1 } : { borderLeft: 1 }),
	} as const;
}

export function DiffPanelColumn({
	sessionId,
	panel,
	sessions,
	sendInput,
}: {
	sessionId: string;
	panel: DiffPanel;
	sessions: SessionInfo[];
	sendInput: (sessionId: string, data: string) => void;
}) {
	const { closePanel, setPanelScope, togglePanelMode } = useDiffPanels();
	const { full, stacked } = useSplitPanelContext();

	return (
		<Box sx={columnSx(full, stacked)}>
			<ApiNodeContext.Provider value={panel.node}>
				<DiffContent
					cwd={panel.cwd}
					ownerSessionId={sessionId}
					conversation={panel.conversation}
					scope={panel.scope}
					onScopeChange={(scope) => setPanelScope(sessionId, scope)}
					sessions={sessions}
					sendInput={sendInput}
					mode={panel.mode}
					onToggleMode={() => togglePanelMode(sessionId)}
					onClose={() => closePanel(sessionId)}
					scrollRegionProps={{
						"data-diff-session-id": sessionId,
						tabIndex: -1,
					}}
				/>
			</ApiNodeContext.Provider>
		</Box>
	);
}
