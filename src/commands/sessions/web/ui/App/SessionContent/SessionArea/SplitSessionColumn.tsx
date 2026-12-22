import type { ComponentProps } from "react";
import type { SendPrDecision } from "./SessionPreviewSplit/useSessionPreviewSource";
import { SessionSplit } from "./SessionSplit";
import { SessionTerminalColumn } from "./SessionTerminalColumn";

/** The session's terminal column beside its one side panel. */
export function SplitSessionColumn({
	sendPrDecision,
	...column
}: ComponentProps<typeof SessionTerminalColumn> & {
	sendPrDecision: SendPrDecision;
}) {
	return (
		<SessionSplit
			session={column.activeSession}
			sessions={column.sessions}
			sendInput={column.sendInput}
			sendPrDecision={sendPrDecision}
		>
			<SessionTerminalColumn {...column} />
		</SessionSplit>
	);
}
