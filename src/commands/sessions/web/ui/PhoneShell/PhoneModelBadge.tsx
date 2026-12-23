import Box from "@mui/material/Box";
import { tokenBadgeSx } from "../designSystem/tokenBadgeSx";
import { modelLabel } from "../modelLabel";
import { sessionModel } from "../sessionModel";
import type { SessionInfo } from "../types";

export function PhoneModelBadge({ session }: { session: SessionInfo }) {
	const model = sessionModel(session);
	if (!session.sdk || !model) return null;
	return (
		<Box
			component="span"
			sx={tokenBadgeSx("neutral")}
			data-testid="model-badge"
		>
			{modelLabel(model)}
		</Box>
	);
}
