import Box from "@mui/material/Box";
import type { WrapUpStage } from "../../../../../../../shared/SessionInfoBase";

export function WrapUpQueuedCaption({ wrapUp }: { wrapUp?: WrapUpStage }) {
	if (wrapUp !== "queued") return null;
	return (
		<Box component="span" sx={{ whiteSpace: "nowrap" }}>
			wrap-up queued
		</Box>
	);
}
