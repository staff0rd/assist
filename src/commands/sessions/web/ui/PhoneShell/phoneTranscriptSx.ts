import type { PrPreview } from "../../../shared/SessionInfoBase";
import { pendingBrowserRequest } from "./pendingBrowserRequest";
import { pendingCheck } from "./pendingCheck";
import { pendingPreview } from "./pendingPreview";
import { pendingQuestion } from "./pendingQuestion";

const terminalSx = {
	flex: 1,
	minHeight: 0,
	display: "flex",
	flexDirection: "column",
} as const;

const askTerminalSx = { ...terminalSx, flex: "0 0 22%" } as const;

const collapsibleTerminalSx = { ...terminalSx, minHeight: "22%" } as const;

export function phoneTranscriptSx(
	selected: PrPreview | undefined,
	collapsible: boolean,
) {
	if (collapsible) return collapsibleTerminalSx;
	const asking = Boolean(
		pendingPreview(selected) ??
		pendingQuestion(selected) ??
		pendingCheck(selected) ??
		pendingBrowserRequest(selected),
	);
	return asking ? askTerminalSx : terminalSx;
}
