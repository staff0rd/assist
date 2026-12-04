import TaskAltIcon from "@mui/icons-material/TaskAlt";
import IconButton from "@mui/material/IconButton";
import { groupHeaderButtonSx } from "./groupHeaderButtonSx";
import { WrapUpDialog } from "./GroupWrapUpButton/WrapUpDialog";
import { groupCloseClassName } from "./GroupCloseButton";
import type { SessionInfo } from "../../../../../../../../../types";
import { StopCardActivation } from "../../../../../../../../../StopCardActivation";
import { useShiftSkipConfirm } from "../../../../../../../../../useShiftSkipConfirm";
import { isAgentSession } from "../../../../../../../wrapUp/isAgentSession";
import { useWrapUpContext } from "../../../../../../../wrapUp/useWrapUpContext";

export function GroupWrapUpButton({
	groupKey,
	label,
	sessions,
}: {
	groupKey: string;
	label: string;
	sessions: SessionInfo[];
}) {
	const { start } = useWrapUpContext();
	const agents = sessions.filter(isAgentSession);
	const ids = agents.map((s) => s.id);
	const wrapUp = (note: string) => start(groupKey, ids, note);
	const { confirming, close, triggerHandlers, withHint } = useShiftSkipConfirm(
		() => wrapUp(""),
	);
	if (agents.length === 0) return null;
	const running = agents.filter((s) => s.status === "running").length;

	return (
		<>
			<IconButton
				size="small"
				className={groupCloseClassName}
				{...triggerHandlers}
				aria-label={`Wrap up all sessions in ${label}`}
				title={withHint(`Wrap up all sessions in ${label}`)}
				sx={groupHeaderButtonSx}
			>
				<TaskAltIcon sx={{ fontSize: 14 }} />
			</IconButton>
			{confirming && (
				<StopCardActivation>
					<WrapUpDialog
						label={label}
						count={agents.length}
						running={running}
						onConfirm={(note) => {
							close();
							wrapUp(note);
						}}
						onCancel={close}
					/>
				</StopCardActivation>
			)}
		</>
	);
}
