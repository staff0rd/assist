import Box from "@mui/material/Box";
import Tooltip from "@mui/material/Tooltip";
import { browserPromptHint } from "../../../../../../../browserPromptHint";
import { tokenBadgeSx } from "../../../../../../../designSystem/tokenBadgeSx";
import { activeBrowserPrompt } from "../../../../../../../displayStatus";
import type { SessionInfo } from "../../../../../../../types";

const sx = tokenBadgeSx("warning");

export function BrowserBadge({ session }: { session: SessionInfo }) {
	const prompt = activeBrowserPrompt(session);
	if (!prompt) return null;
	return (
		<Tooltip title={browserPromptHint(prompt)} describeChild>
			<Box component="span" sx={sx}>
				Browser
			</Box>
		</Tooltip>
	);
}
