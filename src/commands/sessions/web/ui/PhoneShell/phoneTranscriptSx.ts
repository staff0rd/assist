import type { SessionInfo } from "../types";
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

export function phoneTranscriptSx(session: SessionInfo, collapsible: boolean) {
	if (collapsible) return collapsibleTerminalSx;
	const asking = Boolean(
		pendingPreview(session) ??
		pendingQuestion(session) ??
		pendingCheck(session),
	);
	return asking ? askTerminalSx : terminalSx;
}
