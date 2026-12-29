import Box from "@mui/material/Box";
import { BoardCard } from "./BoardCard";
import { sessionTitle } from "../../../../shared/sessionTitle";
import type { SessionInfo } from "../../types";
import { askedText } from "./askedText";
import { CardPhaseProgress } from "./CardPhaseProgress";
import { cardTextSx } from "./cardTextSx";
import { clampSx } from "../clampSx";
import { needsYouChip } from "./needsYouChip";
import { NeedsYouCardHead } from "./NeedsYouCardHead";
import { sessionTypeSize } from "../sessionTypeSize";

export function NeedsYouCard({
	session,
	selected,
	onOpen,
}: {
	session: SessionInfo;
	selected: boolean;
	onOpen: () => void;
}) {
	const chip = needsYouChip(session);
	return (
		<BoardCard
			tone={chip.color}
			selected={selected}
			onOpen={onOpen}
			testId="needs-you-card"
		>
			<NeedsYouCardHead session={session} chip={chip} />
			<Box sx={[cardTextSx.title, clampSx(2)]}>{sessionTitle(session)}</Box>
			<Box
				sx={[
					{
						typography: "body2",
						fontSize: sessionTypeSize("body2"),
						color: "text.primary",
						opacity: 0.85,
					},
					clampSx(4),
				]}
			>
				{askedText(session)}
			</Box>
			<CardPhaseProgress session={session} tone={chip.color} />
		</BoardCard>
	);
}
