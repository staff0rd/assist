import { BrowserPromptButton } from "../../../../../../../BrowserPromptButton";
import { promptButtonSx } from "../../../../../../../designSystem/promptButtonSx";
import { tokenBadgeSx } from "../../../../../../../designSystem/tokenBadgeSx";
import { activeBrowserPrompt } from "../../../../../../../displayStatus";
import type { SessionInfo } from "../../../../../../../types";
import { cardTriggerKeys } from "../../../../cardTriggerKeys";

const sx = [
	tokenBadgeSx("warning"),
	{ display: "inline-flex", alignItems: "center", gap: 0.5, flexShrink: 0 },
	// why: the card's meta line clips anything drawn outside the badge
	promptButtonSx(-2),
];

export function BrowserBadge({ session }: { session: SessionInfo }) {
	const prompt = activeBrowserPrompt(session);
	if (!prompt) return null;
	return (
		<BrowserPromptButton
			{...cardTriggerKeys.triggerProps}
			sessionId={session.id}
			prompt={prompt}
			sx={sx}
		/>
	);
}
