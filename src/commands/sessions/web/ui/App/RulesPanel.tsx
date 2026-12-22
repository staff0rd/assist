import Box from "@mui/material/Box";
import { AdvicePayloadView } from "./AdvicePayloadView";
import { RepoChip } from "./RulesView/RepoChip";
import type { RulesSocket } from "./RulesView/useRulesSessionActions";
import { RulesView } from "./RulesView";
import { SessionTextSizeTheme } from "./SessionTextSizeTheme";
import { SplitPanelBar } from "./SplitPanel/SplitPanelBar";
import { useSplitPanelContext } from "./SplitPanel/useSplitPanelContext";
import { closeRulesPanel, useRulesPanel } from "./useRulesPanel";
import { useRepoSelectionContext } from "../useRepoSelectionContext";

const TITLES = {
	rules: ["Rules", "Every rule your sessions follow in"],
	payload: [
		"Session instructions payload",
		"What assist advise sends sessions in",
	],
} as const;

type Props = { socket: RulesSocket; cardId: string | null };

export function RulesPanel({ socket, cardId }: Props) {
	const { view } = useRulesPanel();
	const { full, stacked } = useSplitPanelContext();
	const { selectedCwd } = useRepoSelectionContext();
	const [title, lead] = TITLES[view];
	return (
		<Box
			component="section"
			aria-label={title}
			sx={{
				flex: 1,
				minWidth: 0,
				display: "flex",
				flexDirection: "column",
				bgcolor: "background.default",
				...(stacked ? { borderTop: 1 } : { borderLeft: 1 }),
				borderColor: "divider",
			}}
		>
			<SplitPanelBar
				title={title}
				subtitle={
					<>
						{lead} <RepoChip cwd={selectedCwd} />
					</>
				}
				subject="Rules"
				onClose={closeRulesPanel}
			/>
			<Box sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
				<SessionTextSizeTheme>
					{view === "payload" ? (
						<AdvicePayloadView
							createHarnessSession={socket.createHarnessSession}
						/>
					) : (
						<RulesView socket={socket} cardId={cardId} wide={full} />
					)}
				</SessionTextSizeTheme>
			</Box>
		</Box>
	);
}
