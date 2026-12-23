import Box from "@mui/material/Box";
import { repoLabel } from "../../App/repoLabel";
import { sessionTitle } from "../../../../shared/sessionTitle";
import { displayStatus } from "../../displayStatus";
import type { SessionInfo } from "../../types";
import { PhoneConversationIdChip } from "../PhoneConversationIdChip";
import { PhoneSheetGrab } from "../PhoneSheetGrab";
import { PhoneSessionIdCopy } from "./PhoneSessionIdCopy";

const idRowSx = { display: "flex", mt: 0.75 } as const;

const headerSx = { px: 2, pt: 0.75, pb: 1.25 } as const;

const subtitleSx = {
	fontSize: 13,
	color: "text.secondary",
	fontFamily: "fontFamilyMono",
} as const;

export function PhoneActionSheetHeader({
	session,
	localNode,
}: {
	session: SessionInfo;
	localNode: string | undefined;
}) {
	const subtitle = [
		repoLabel(session.cwd),
		session.node ?? localNode,
		displayStatus(session),
	]
		.filter(Boolean)
		.join(" · ");
	const conversationId = session.harnessSessionId ?? session.claudeSessionId;
	return (
		<>
			<PhoneSheetGrab />
			<Box sx={headerSx}>
				<Box sx={{ fontSize: 17, fontWeight: 600 }}>
					{sessionTitle(session)}
				</Box>
				<Box sx={subtitleSx}>
					{subtitle}
					{" · "}
					<PhoneSessionIdCopy id={session.id} />
				</Box>
				{conversationId && (
					<Box sx={idRowSx}>
						<PhoneConversationIdChip
							conversationId={conversationId}
							harness={session.harness}
						/>
					</Box>
				)}
			</Box>
		</>
	);
}
