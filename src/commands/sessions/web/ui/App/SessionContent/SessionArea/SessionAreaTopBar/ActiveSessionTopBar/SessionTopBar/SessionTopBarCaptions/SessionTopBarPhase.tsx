import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { ReviewPhaseBadge } from "../../../../../../ReviewPhaseBadge";
import type { SessionInfo } from "../../../../../../../types";
import { sessionPhaseCaption } from "./sessionPhaseCaption";

const rowSx = {
	display: "flex",
	alignItems: "center",
	gap: 0.75,
	minWidth: 0,
	color: "text.secondary",
	fontSize: "0.875rem",
} as const;

const countSx = {
	flexShrink: 0,
	fontSize: "inherit",
	whiteSpace: "nowrap",
} as const;

const sepSx = { flexShrink: 0, fontSize: "inherit", opacity: 0.35 } as const;

const textSx = {
	color: "text.secondary",
	fontSize: "0.875rem",
	minWidth: 0,
	overflow: "hidden",
	textOverflow: "ellipsis",
	whiteSpace: "nowrap",
} as const;

export function SessionTopBarPhase({ session }: { session: SessionInfo }) {
	const { text, count, finalPhase } = sessionPhaseCaption(session);
	if (!text) return null;

	const caption = <Typography sx={textSx}>{text}</Typography>;
	if (!count) return caption;

	return (
		<Box sx={rowSx} data-testid="top-bar-phase">
			{finalPhase ? (
				<Box sx={{ display: "flex", flexShrink: 0 }}>
					<ReviewPhaseBadge label={count} />
				</Box>
			) : (
				<>
					<Typography component="span" sx={countSx}>
						{count}
					</Typography>
					<Typography component="span" sx={sepSx}>
						·
					</Typography>
				</>
			)}
			{caption}
		</Box>
	);
}
