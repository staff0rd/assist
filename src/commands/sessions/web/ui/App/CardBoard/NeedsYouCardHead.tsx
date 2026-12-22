import Box from "@mui/material/Box";
import { BrowserPromptButton } from "../../BrowserPromptButton";
import { promptButtonSx } from "../../designSystem/promptButtonSx";
import { statusPillSx } from "../../designSystem/statusPillSx";
import type { SessionInfo } from "../../types";
import { CardBacklogChips } from "./CardBacklogChips";
import { CardRepo } from "./CardRepo";
import { CardClose } from "./CardClose";
import { cardTextSx } from "./cardTextSx";
import type { needsYouChip } from "./needsYouChip";

export function NeedsYouCardHead({
	session,
	chip,
}: {
	session: SessionInfo;
	chip: ReturnType<typeof needsYouChip>;
}) {
	const pillSx = [
		statusPillSx(`${chip.color}.main`),
		{ typography: "caption", fontWeight: 600, py: 0.25 },
	];
	return (
		<Box sx={cardTextSx.head}>
			{chip.prompt ? (
				<BrowserPromptButton
					sessionId={session.id}
					prompt={chip.prompt}
					sx={[...pillSx, promptButtonSx(2)]}
				/>
			) : (
				<Box component="span" sx={pillSx}>
					{chip.label}
				</Box>
			)}
			<CardBacklogChips session={session} />
			<CardRepo session={session} />
			<CardClose session={session} />
		</Box>
	);
}
