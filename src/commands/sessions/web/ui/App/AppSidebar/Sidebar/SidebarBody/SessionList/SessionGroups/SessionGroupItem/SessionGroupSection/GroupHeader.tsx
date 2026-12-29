import Box from "@mui/material/Box";
import {
	GroupCloseButton,
	groupCloseClassName,
} from "./GroupHeader/GroupCloseButton";
import { GroupStatusTally } from "./GroupHeader/GroupStatusTally";
import { GroupToggle } from "./GroupHeader/GroupToggle";
import { GroupWrapUpButton } from "./GroupHeader/GroupWrapUpButton";
import { GroupWrapUpTally } from "./GroupHeader/GroupWrapUpTally";
import type { SessionInfo } from "../../../../../../../../types";

const headerSx = {
	display: "flex",
	flexWrap: "wrap",
	alignItems: "center",
	columnGap: 0.75,
	p: "8px 12px 4px",
	bgcolor: "background.paper",
	position: "sticky",
	top: 0,
	zIndex: 1,
	[`&:hover .${groupCloseClassName}`]: { opacity: 1 },
} as const;

export function GroupHeader({
	groupKey,
	label,
	sessions,
	collapsed,
	pinned,
	onToggle,
	onDismiss,
}: {
	groupKey: string;
	label: string;
	sessions: SessionInfo[];
	collapsed: boolean;
	pinned: boolean;
	onToggle: () => void;
	onDismiss: (id: string) => void;
}) {
	return (
		<Box sx={headerSx}>
			<GroupToggle
				label={label}
				count={sessions.length}
				collapsedSummary={<GroupStatusTally sessions={sessions} />}
				collapsed={collapsed}
				pinned={pinned}
				onToggle={onToggle}
			/>
			<GroupWrapUpTally groupKey={groupKey} sessions={sessions} />
			<GroupWrapUpButton
				groupKey={groupKey}
				label={label}
				sessions={sessions}
			/>
			<GroupCloseButton
				label={label}
				sessionIds={sessions.map((s) => s.id)}
				onDismiss={onDismiss}
			/>
		</Box>
	);
}
